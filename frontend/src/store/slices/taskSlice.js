import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import api from "../../services/api"

// Async thunks
export const fetchTasks = createAsyncThunk("tasks/fetchTasks", async (params = {}, { rejectWithValue }) => {
  try {
    const response = await api.get("/tasks", { params })
    return response.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to fetch tasks")
  }
})

export const fetchTask = createAsyncThunk("tasks/fetchTask", async (id, { rejectWithValue }) => {
  try {
    const response = await api.get(`/tasks/${id}`)
    return response.data.task
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to fetch task")
  }
})

export const createTask = createAsyncThunk("tasks/createTask", async (taskData, { rejectWithValue }) => {
  try {
    const formData = new FormData()

    // Append task data
    Object.keys(taskData).forEach((key) => {
      if (key !== "documents" && taskData[key] !== null && taskData[key] !== undefined) {
        formData.append(key, taskData[key])
      }
    })

    // Append documents
    if (taskData.documents) {
      taskData.documents.forEach((file) => {
        formData.append("documents", file)
      })
    }

    const response = await api.post("/tasks", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    return response.data.task
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to create task")
  }
})

export const updateTask = createAsyncThunk("tasks/updateTask", async ({ id, taskData }, { rejectWithValue }) => {
  try {
    const formData = new FormData()

    // Append task data
    Object.keys(taskData).forEach((key) => {
      if (key !== "documents" && taskData[key] !== null && taskData[key] !== undefined) {
        formData.append(key, taskData[key])
      }
    })

    // Append new documents
    if (taskData.documents) {
      taskData.documents.forEach((file) => {
        formData.append("documents", file)
      })
    }

    const response = await api.put(`/tasks/${id}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    return response.data.task
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to update task")
  }
})

export const deleteTask = createAsyncThunk("tasks/deleteTask", async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/tasks/${id}`)
    return id
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to delete task")
  }
})

export const deleteTaskDocument = createAsyncThunk(
  "tasks/deleteTaskDocument",
  async ({ taskId, documentId }, { rejectWithValue }) => {
    try {
      await api.delete(`/tasks/${taskId}/documents/${documentId}`)
      return { taskId, documentId }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to delete document")
    }
  },
)

const taskSlice = createSlice({
  name: "tasks",
  initialState: {
    tasks: [],
    currentTask: null,
    pagination: null,
    loading: false,
    error: null,
    filters: {
      status: "",
      priority: "",
      assignedTo: "",
      sortBy: "createdAt",
      sortOrder: "desc",
    },
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearCurrentTask: (state) => {
      state.currentTask = null
    },
    clearError: (state) => {
      state.error = null
    },
    // Real-time updates
    taskCreated: (state, action) => {
      state.tasks.unshift(action.payload)
    },
    taskUpdated: (state, action) => {
      const index = state.tasks.findIndex((task) => task.id === action.payload.id)
      if (index !== -1) {
        state.tasks[index] = action.payload
      }
      if (state.currentTask && state.currentTask.id === action.payload.id) {
        state.currentTask = action.payload
      }
    },
    taskDeleted: (state, action) => {
      state.tasks = state.tasks.filter((task) => task.id !== action.payload.id)
      if (state.currentTask && state.currentTask.id === action.payload.id) {
        state.currentTask = null
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Tasks
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false
        state.tasks = action.payload.tasks
        state.pagination = action.payload.pagination
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch Task
      .addCase(fetchTask.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchTask.fulfilled, (state, action) => {
        state.loading = false
        state.currentTask = action.payload
      })
      .addCase(fetchTask.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Create Task
      .addCase(createTask.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.loading = false
        state.tasks.unshift(action.payload)
      })
      .addCase(createTask.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Update Task
      .addCase(updateTask.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.loading = false
        const index = state.tasks.findIndex((task) => task.id === action.payload.id)
        if (index !== -1) {
          state.tasks[index] = action.payload
        }
        state.currentTask = action.payload
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Delete Task
      .addCase(deleteTask.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.loading = false
        state.tasks = state.tasks.filter((task) => task.id !== action.payload)
      })
      .addCase(deleteTask.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Delete Task Document
      .addCase(deleteTaskDocument.fulfilled, (state, action) => {
        const { taskId, documentId } = action.payload
        if (state.currentTask && state.currentTask.id === taskId) {
          state.currentTask.documents = state.currentTask.documents.filter((doc) => doc.id !== documentId)
        }
        const taskIndex = state.tasks.findIndex((task) => task.id === taskId)
        if (taskIndex !== -1) {
          state.tasks[taskIndex].documents = state.tasks[taskIndex].documents.filter((doc) => doc.id !== documentId)
        }
      })
  },
})

export const { setFilters, clearCurrentTask, clearError, taskCreated, taskUpdated, taskDeleted } = taskSlice.actions

export default taskSlice.reducer
