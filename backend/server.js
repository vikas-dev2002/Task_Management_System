const express = require("express")
const cors = require("cors")
const helmet = require("helmet")
const path = require("path")
const http = require("http")
const socketIo = require("socket.io")
require("dotenv").config()

const { sequelize } = require("./models")
const authRoutes = require("./routes/auth")
const userRoutes = require("./routes/users")
const taskRoutes = require("./routes/tasks")
const swaggerSetup = require("./config/swagger")

const app = express()
const server = http.createServer(app)
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
})

// Middleware
app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Static files for uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")))

// Socket.IO
app.set("io", io)
io.on("connection", (socket) => {
  console.log("User connected:", socket.id)

  socket.on("join-room", (userId) => {
    socket.join(`user-${userId}`)
  })

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id)
  })
})

// Routes
app.use("/api/auth", authRoutes)
app.use("/api/users", userRoutes)
app.use("/api/tasks", taskRoutes)

// Swagger documentation
swaggerSetup(app)

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ message: "Something went wrong!" })
})

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ message: "Route not found" })
})

const PORT = process.env.PORT || 5000

// Database connection and server start
sequelize
  .authenticate()
  .then(() => {
    console.log("Database connected successfully")
    return sequelize.sync({ force: false })
  })
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
      console.log(`API Documentation available at http://localhost:${PORT}/api-docs`)
    })
  })
  .catch((err) => {
    console.error("Unable to connect to database:", err)
  })

module.exports = app
