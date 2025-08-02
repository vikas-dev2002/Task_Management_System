const express = require("express")
const Joi = require("joi")
const { User, Task } = require("../models")
const { auth, adminAuth } = require("../middleware/auth")

const router = express.Router()

// Validation schemas
const userSchema = Joi.object({
  email: Joi.string().email().required(),
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  role: Joi.string().valid("user", "admin"),
  isActive: Joi.boolean(),
})

const updateUserSchema = Joi.object({
  email: Joi.string().email(),
  firstName: Joi.string(),
  lastName: Joi.string(),
  role: Joi.string().valid("user", "admin"),
  isActive: Joi.boolean(),
  password: Joi.string().min(6),
})

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users (Admin only)
 *     tags: [Users]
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
 *         name: role
 *         schema:
 *           type: string
 *           enum: [user, admin]
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *       403:
 *         description: Access denied
 */
router.get("/", auth, adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, role, isActive, sortBy = "createdAt", sortOrder = "desc" } = req.query

    const offset = (page - 1) * limit
    const where = {}

    if (role) where.role = role
    if (isActive !== undefined) where.isActive = isActive === "true"

    const { count, rows: users } = await User.findAndCountAll({
      where,
      attributes: { exclude: ["password"] },
      order: [[sortBy, sortOrder.toUpperCase()]],
      limit: Number.parseInt(limit),
      offset: Number.parseInt(offset),
    })

    res.json({
      users,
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
 * /api/users/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags: [Users]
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
 *         description: User retrieved successfully
 *       404:
 *         description: User not found
 */
router.get("/:id", auth, async (req, res) => {
  try {
    // Users can only view their own profile unless they're admin
    if (req.user.role !== "admin" && req.user.id !== req.params.id) {
      return res.status(403).json({ message: "Access denied" })
    }

    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ["password"] },
      include: [
        {
          model: Task,
          as: "assignedTasks",
          attributes: ["id", "title", "status", "priority", "dueDate"],
        },
        {
          model: Task,
          as: "createdTasks",
          attributes: ["id", "title", "status", "priority", "dueDate"],
        },
      ],
    })

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    res.json({ user })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Create a new user (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - firstName
 *               - lastName
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               password:
 *                 type: string
 *                 minLength: 6
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *               isActive:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Validation error
 *       403:
 *         description: Access denied
 */
router.post("/", auth, adminAuth, async (req, res) => {
  try {
    const { error } = userSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ message: error.details[0].message })
    }

    const { email, firstName, lastName, role = "user", isActive = true } = req.body

    const existingUser = await User.findOne({ where: { email } })
    if (existingUser) {
      return res.status(400).json({ message: "User already exists with this email" })
    }

    const user = await User.create({
      email,
      firstName,
      lastName,
      role,
      isActive,
      password: "TempPassword123!", // Temporary password - should be changed on first login
    })

    const userResponse = user.toJSON()
    delete userResponse.password

    res.status(201).json({
      message: "User created successfully",
      user: userResponse,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Update user
 *     tags: [Users]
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
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               password:
 *                 type: string
 *                 minLength: 6
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: User updated successfully
 *       404:
 *         description: User not found
 *       403:
 *         description: Access denied
 */
router.put("/:id", auth, async (req, res) => {
  try {
    // Users can only update their own profile unless they're admin
    // Admins can update role and isActive, users cannot
    if (req.user.role !== "admin" && req.user.id !== req.params.id) {
      return res.status(403).json({ message: "Access denied" })
    }

    const { error } = updateUserSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ message: error.details[0].message })
    }

    const user = await User.findByPk(req.params.id)
    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    const updateData = { ...req.body }

    // Non-admin users cannot change role or isActive
    if (req.user.role !== "admin") {
      delete updateData.role
      delete updateData.isActive
    }

    await user.update(updateData)

    const updatedUser = await User.findByPk(req.params.id, {
      attributes: { exclude: ["password"] },
    })

    res.json({
      message: "User updated successfully",
      user: updatedUser,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Delete user (Admin only)
 *     tags: [Users]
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
 *         description: User deleted successfully
 *       404:
 *         description: User not found
 *       403:
 *         description: Access denied
 */
router.delete("/:id", auth, adminAuth, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id)
    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    // Prevent admin from deleting themselves
    if (user.id === req.user.id) {
      return res.status(400).json({ message: "Cannot delete your own account" })
    }

    await user.destroy()

    res.json({ message: "User deleted successfully" })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

/**
 * @swagger
 * /api/users/assignable:
 *   get:
 *     summary: Get users that can be assigned to tasks
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Assignable users retrieved successfully
 */
router.get("/assignable/list", auth, async (req, res) => {
  try {
    const users = await User.findAll({
      where: { isActive: true },
      attributes: ["id", "firstName", "lastName", "email"],
      order: [
        ["firstName", "ASC"],
        ["lastName", "ASC"],
      ],
    })

    res.json({ users })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router
