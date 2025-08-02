const express = require("express")
const multer = require("multer")
const path = require("path")
const fs = require("fs")
const Joi = require("joi")
const { Op } = require("sequelize")
const { Task, User, TaskDocument } = require("../models")
const { auth, adminAuth } = require("../middleware/auth")

const router = express.Router()

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "../uploads")
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9)
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname))
  },
})

const fileFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") {
    cb(null, true)
  } else {
    cb(new Error("Only PDF files are allowed"), false)
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 3, // Maximum 3 files
  },
})

// Validation schemas
const taskSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow(""),
  status: Joi.string().valid("pending", "in-progress", "completed", "cancelled"),
  priority: Joi.string().valid("low", "medium", "high", "urgent"),
  dueDate: Joi.date().allow(null),
  assignedTo: Joi.string().uuid().allow(null),
})

/**
 * @swagger
 * /api/tasks:
 *   get:
 *     summary: Get all tasks with filtering, sorting, and pagination
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, in-progress, completed, cancelled]
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, medium, high, urgent]
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, dueDate, priority, status]
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Tasks retrieved successfully
 */
router.get("/", auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, priority, assignedTo, sortBy = "createdAt", sortOrder = "desc" } = req.query

    const offset = (page - 1) * limit
    const where = {}

    // Apply filters
    if (status) where.status = status
    if (priority) where.priority = priority
    if (assignedTo) where.assignedTo = assignedTo

    // Non-admin users can only see their own tasks or tasks assigned to them
    if (req.user.role !== "admin") {
      where[Op.or] = [{ createdBy: req.user.id }, { assignedTo: req.user.id }]
    }

    const { count, rows: tasks } = await Task.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: "assignee",
          attributes: ["id", "firstName", "lastName", "email"],
        },
        {
          model: User,
          as: "creator",
          attributes: ["id", "firstName", "lastName", "email"],
        },
        {
          model: TaskDocument,
          as: "documents",
          attributes: ["id", "filename", "originalName", "size"],
        },
      ],
      order: [[sortBy, sortOrder.toUpperCase()]],
      limit: Number.parseInt(limit),
      offset: Number.parseInt(offset),
    })

    res.json({
      tasks,
      pagination: {
        currentPage: Number.parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: Number.parseInt(limit),
      },
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

/**
 * @swagger
 * /api/tasks/{id}:
 *   get:
 *     summary: Get task by ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task retrieved successfully
 *       404:
 *         description: Task not found
 */
router.get("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "assignee",
          attributes: ["id", "firstName", "lastName", "email"],
        },
        {
          model: User,
          as: "creator",
          attributes: ["id", "firstName", "lastName", "email"],
        },
        {
          model: TaskDocument,
          as: "documents",
        },
      ],
    })

    if (!task) {
      return res.status(404).json({ message: "Task not found" })
    }

    // Check if user has permission to view this task
    if (req.user.role !== "admin" && task.createdBy !== req.user.id && task.assignedTo !== req.user.id) {
      return res.status(403).json({ message: "Access denied" })
    }

    res.json({ task })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

/**
 * @swagger
 * /api/tasks:
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [pending, in-progress, completed, cancelled]
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high, urgent]
 *               dueDate:
 *                 type: string
 *                 format: date
 *               assignedTo:
 *                 type: string
 *               documents:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Task created successfully
 */
router.post("/", auth, upload.array("documents", 3), async (req, res) => {
  try {
    const { error } = taskSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ message: error.details[0].message })
    }

    const taskData = {
      ...req.body,
      createdBy: req.user.id,
    }

    // If dueDate is provided, ensure it's a valid date
    if (taskData.dueDate) {
      taskData.dueDate = new Date(taskData.dueDate)
    }

    const task = await Task.create(taskData)

    // Handle file uploads
    if (req.files && req.files.length > 0) {
      const documentPromises = req.files.map((file) =>
        TaskDocument.create({
          taskId: task.id,
          filename: file.filename,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          path: file.path,
        }),
      )
      await Promise.all(documentPromises)
    }

    // Fetch the complete task with associations
    const completeTask = await Task.findByPk(task.id, {
      include: [
        {
          model: User,
          as: "assignee",
          attributes: ["id", "firstName", "lastName", "email"],
        },
        {
          model: User,
          as: "creator",
          attributes: ["id", "firstName", "lastName", "email"],
        },
        {
          model: TaskDocument,
          as: "documents",
        },
      ],
    })

    // Emit real-time update
    const io = req.app.get("io")
    io.emit("task-created", completeTask)

    res.status(201).json({
      message: "Task created successfully",
      task: completeTask,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

/**
 * @swagger
 * /api/tasks/{id}:
 *   put:
 *     summary: Update a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [pending, in-progress, completed, cancelled]
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high, urgent]
 *               dueDate:
 *                 type: string
 *                 format: date
 *               assignedTo:
 *                 type: string
 *               documents:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Task updated successfully
 *       404:
 *         description: Task not found
 */
router.put("/:id", auth, upload.array("documents", 3), async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id)

    if (!task) {
      return res.status(404).json({ message: "Task not found" })
    }

    // Check permissions
    if (req.user.role !== "admin" && task.createdBy !== req.user.id) {
      return res.status(403).json({ message: "Access denied" })
    }

    const { error } = taskSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ message: error.details[0].message })
    }

    const updateData = { ...req.body }
    if (updateData.dueDate) {
      updateData.dueDate = new Date(updateData.dueDate)
    }

    await task.update(updateData)

    // Handle new file uploads
    if (req.files && req.files.length > 0) {
      const documentPromises = req.files.map((file) =>
        TaskDocument.create({
          taskId: task.id,
          filename: file.filename,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          path: file.path,
        }),
      )
      await Promise.all(documentPromises)
    }

    // Fetch updated task
    const updatedTask = await Task.findByPk(task.id, {
      include: [
        {
          model: User,
          as: "assignee",
          attributes: ["id", "firstName", "lastName", "email"],
        },
        {
          model: User,
          as: "creator",
          attributes: ["id", "firstName", "lastName", "email"],
        },
        {
          model: TaskDocument,
          as: "documents",
        },
      ],
    })

    // Emit real-time update
    const io = req.app.get("io")
    io.emit("task-updated", updatedTask)

    res.json({
      message: "Task updated successfully",
      task: updatedTask,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

/**
 * @swagger
 * /api/tasks/{id}:
 *   delete:
 *     summary: Delete a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task deleted successfully
 *       404:
 *         description: Task not found
 */
router.delete("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [{ model: TaskDocument, as: "documents" }],
    })

    if (!task) {
      return res.status(404).json({ message: "Task not found" })
    }

    // Check permissions
    if (req.user.role !== "admin" && task.createdBy !== req.user.id) {
      return res.status(403).json({ message: "Access denied" })
    }

    // Delete associated files
    if (task.documents) {
      task.documents.forEach((doc) => {
        if (fs.existsSync(doc.path)) {
          fs.unlinkSync(doc.path)
        }
      })
    }

    await task.destroy()

    // Emit real-time update
    const io = req.app.get("io")
    io.emit("task-deleted", { id: req.params.id })

    res.json({ message: "Task deleted successfully" })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

/**
 * @swagger
 * /api/tasks/{id}/documents/{documentId}:
 *   get:
 *     summary: Download task document
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: documentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Document downloaded successfully
 *       404:
 *         description: Document not found
 */
router.get("/:id/documents/:documentId", auth, async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id)

    if (!task) {
      return res.status(404).json({ message: "Task not found" })
    }

    // Check permissions
    if (req.user.role !== "admin" && task.createdBy !== req.user.id && task.assignedTo !== req.user.id) {
      return res.status(403).json({ message: "Access denied" })
    }

    const document = await TaskDocument.findOne({
      where: {
        id: req.params.documentId,
        taskId: req.params.id,
      },
    })

    if (!document) {
      return res.status(404).json({ message: "Document not found" })
    }

    if (!fs.existsSync(document.path)) {
      return res.status(404).json({ message: "File not found on server" })
    }

    res.setHeader("Content-Type", document.mimeType)
    res.setHeader("Content-Disposition", `attachment; filename="${document.originalName}"`)
    res.sendFile(path.resolve(document.path))
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

/**
 * @swagger
 * /api/tasks/{id}/documents/{documentId}:
 *   delete:
 *     summary: Delete task document
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: documentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Document deleted successfully
 *       404:
 *         description: Document not found
 */
router.delete("/:id/documents/:documentId", auth, async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id)

    if (!task) {
      return res.status(404).json({ message: "Task not found" })
    }

    // Check permissions
    if (req.user.role !== "admin" && task.createdBy !== req.user.id) {
      return res.status(403).json({ message: "Access denied" })
    }

    const document = await TaskDocument.findOne({
      where: {
        id: req.params.documentId,
        taskId: req.params.id,
      },
    })

    if (!document) {
      return res.status(404).json({ message: "Document not found" })
    }

    // Delete file from filesystem
    if (fs.existsSync(document.path)) {
      fs.unlinkSync(document.path)
    }

    await document.destroy()

    res.json({ message: "Document deleted successfully" })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router
