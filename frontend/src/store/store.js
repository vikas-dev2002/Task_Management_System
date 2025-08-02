import { configureStore } from "@reduxjs/toolkit"
import authSlice from "./slices/authSlice"
import taskSlice from "./slices/taskSlice"
import userSlice from "./slices/userSlice"
import socketSlice from "./slices/socketSlice"

export const store = configureStore({
  reducer: {
    auth: authSlice,
    tasks: taskSlice,
    users: userSlice,
    socket: socketSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["socket/initializeSocket"],
        ignoredPaths: ["socket.socket"],
      },
    }),
})
