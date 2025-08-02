const { Sequelize } = require("sequelize")
require("dotenv").config()

const sequelize = new Sequelize(
  process.env.DATABASE_URL || "postgresql://postgres:password@localhost:5432/taskmanager",
  {
    dialect: "postgres",
    logging: false,
  },
)

const User = require("./User")(sequelize)
const Task = require("./Task")(sequelize)
const TaskDocument = require("./TaskDocument")(sequelize)

// Define associations
User.hasMany(Task, { foreignKey: "assignedTo", as: "assignedTasks" })
User.hasMany(Task, { foreignKey: "createdBy", as: "createdTasks" })
Task.belongsTo(User, { foreignKey: "assignedTo", as: "assignee" })
Task.belongsTo(User, { foreignKey: "createdBy", as: "creator" })

Task.hasMany(TaskDocument, { foreignKey: "taskId", as: "documents" })
TaskDocument.belongsTo(Task, { foreignKey: "taskId" })

module.exports = {
  sequelize,
  User,
  Task,
  TaskDocument,
}
