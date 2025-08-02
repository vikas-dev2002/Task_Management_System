import { createSlice } from "@reduxjs/toolkit"
import io from "socket.io-client"
import { taskCreated, taskUpdated, taskDeleted } from "./taskSlice"

const socketSlice = createSlice({
  name: "socket",
  initialState: {
    socket: null,
    connected: false,
  },
  reducers: {
    initializeSocket: (state, action) => {
      if (!state.socket) {
        const socket = io(process.env.REACT_APP_API_URL || "http://localhost:5000")
        state.socket = socket
        return { ...state, socket }
      }
    },
    setConnected: (state, action) => {
      state.connected = action.payload
    },
    disconnectSocket: (state) => {
      if (state.socket) {
        state.socket.disconnect()
        state.socket = null
        state.connected = false
      }
    },
  },
})

export const { initializeSocket, setConnected, disconnectSocket } = socketSlice.actions

// Middleware to handle socket events
export const socketMiddleware = (store) => (next) => (action) => {
  if (action.type === "socket/initializeSocket") {
    const socket = io(process.env.REACT_APP_API_URL || "http://localhost:5000")

    socket.on("connect", () => {
      store.dispatch(setConnected(true))
      const state = store.getState()
      if (state.auth.user) {
        socket.emit("join-room", state.auth.user.id)
      }
    })

    socket.on("disconnect", () => {
      store.dispatch(setConnected(false))
    })

    socket.on("task-created", (task) => {
      store.dispatch(taskCreated(task))
    })

    socket.on("task-updated", (task) => {
      store.dispatch(taskUpdated(task))
    })

    socket.on("task-deleted", (data) => {
      store.dispatch(taskDeleted(data))
    })

    return next({ ...action, payload: socket })
  }

  return next(action)
}

export default socketSlice.reducer
