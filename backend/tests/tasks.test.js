const request = require("supertest")
const app = require("../server")
const { User, Task, sequelize } = require("../models")
const jwt = require("jsonwebtoken")

describe("Tasks", () => {
  let user, adminUser, userToken, adminToken

  beforeAll(async () => {
    await sequelize.sync({ force: true })
  })

  afterAll(async () => {
    await sequelize.close()
  })

  beforeEach(async () => {
    await Task.destroy({ where: {} })
    await User.destroy({ where: {} })

    user = await User.create({
      email: "user@example.com",
      password: "password123",
      firstName: "John",
      lastName: "Doe",
      role: "user",
    })

    adminUser = await User.create({
      email: "admin@example.com",
      password: "password123",
      firstName: "Admin",
      lastName: "User",
      role: "admin",
    })

    userToken = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET)

    adminToken = jwt.sign({ id: adminUser.id, email: adminUser.email, role: adminUser.role }, process.env.JWT_SECRET)
  })

  describe("POST /api/tasks", () => {
    it("should create a new task", async () => {
      const taskData = {
        title: "Test Task",
        description: "Test Description",
        status: "pending",
        priority: "medium",
        assignedTo: user.id,
      }

      const response = await request(app)
        .post("/api/tasks")
        .set("Authorization", `Bearer ${userToken}`)
        .send(taskData)
        .expect(201)

      expect(response.body.message).toBe("Task created successfully")
      expect(response.body.task.title).toBe(taskData.title)
      expect(response.body.task.createdBy).toBe(user.id)
    })

    it("should not create task without authentication", async () => {
      const taskData = {
        title: "Test Task",
        description: "Test Description",
      }

      await request(app).post("/api/tasks").send(taskData).expect(401)
    })
  })

  describe("GET /api/tasks", () => {
    beforeEach(async () => {
      await Task.create({
        title: "User Task",
        description: "Task created by user",
        createdBy: user.id,
        assignedTo: user.id,
      })

      await Task.create({
        title: "Admin Task",
        description: "Task created by admin",
        createdBy: adminUser.id,
        assignedTo: adminUser.id,
      })
    })

    it("should get tasks for authenticated user", async () => {
      const response = await request(app).get("/api/tasks").set("Authorization", `Bearer ${userToken}`).expect(200)

      expect(response.body.tasks).toHaveLength(1)
      expect(response.body.tasks[0].title).toBe("User Task")
    })

    it("should get all tasks for admin", async () => {
      const response = await request(app).get("/api/tasks").set("Authorization", `Bearer ${adminToken}`).expect(200)

      expect(response.body.tasks).toHaveLength(2)
    })

    it("should filter tasks by status", async () => {
      await Task.create({
        title: "Completed Task",
        status: "completed",
        createdBy: user.id,
        assignedTo: user.id,
      })

      const response = await request(app)
        .get("/api/tasks?status=completed")
        .set("Authorization", `Bearer ${userToken}`)
        .expect(200)

      expect(response.body.tasks).toHaveLength(1)
      expect(response.body.tasks[0].status).toBe("completed")
    })
  })
})
