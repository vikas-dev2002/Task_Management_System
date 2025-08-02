const request = require("supertest")
const app = require("../server")
const { User, sequelize } = require("../models")

describe("Authentication", () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true })
  })

  afterAll(async () => {
    await sequelize.close()
  })

  beforeEach(async () => {
    await User.destroy({ where: {} })
  })

  describe("POST /api/auth/register", () => {
    it("should register a new user", async () => {
      const userData = {
        email: "test@example.com",
        password: "password123",
        firstName: "John",
        lastName: "Doe",
      }

      const response = await request(app).post("/api/auth/register").send(userData).expect(201)

      expect(response.body.message).toBe("User registered successfully")
      expect(response.body.token).toBeDefined()
      expect(response.body.user.email).toBe(userData.email)
      expect(response.body.user.password).toBeUndefined()
    })

    it("should not register user with invalid email", async () => {
      const userData = {
        email: "invalid-email",
        password: "password123",
        firstName: "John",
        lastName: "Doe",
      }

      await request(app).post("/api/auth/register").send(userData).expect(400)
    })

    it("should not register user with short password", async () => {
      const userData = {
        email: "test@example.com",
        password: "123",
        firstName: "John",
        lastName: "Doe",
      }

      await request(app).post("/api/auth/register").send(userData).expect(400)
    })
  })

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await User.create({
        email: "test@example.com",
        password: "password123",
        firstName: "John",
        lastName: "Doe",
      })
    })

    it("should login with valid credentials", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "test@example.com",
          password: "password123",
        })
        .expect(200)

      expect(response.body.message).toBe("Login successful")
      expect(response.body.token).toBeDefined()
      expect(response.body.user.email).toBe("test@example.com")
    })

    it("should not login with invalid credentials", async () => {
      await request(app)
        .post("/api/auth/login")
        .send({
          email: "test@example.com",
          password: "wrongpassword",
        })
        .expect(401)
    })
  })
})
