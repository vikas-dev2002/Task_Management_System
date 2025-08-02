import { Link, useLocation } from "react-router-dom"
import { useSelector } from "react-redux"
import { LayoutDashboard, CheckSquare, Users, Plus, User } from "lucide-react"

const Sidebar = () => {
  const location = useLocation()
  const { user } = useSelector((state) => state.auth)

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Tasks", href: "/tasks", icon: CheckSquare },
    { name: "Create Task", href: "/tasks/new", icon: Plus },
    ...(user?.role === "admin" ? [{ name: "Users", href: "/users", icon: Users }] : []),
    { name: "Profile", href: "/profile", icon: User },
  ]

  return (
    <div className="w-64 bg-white shadow-sm border-r border-gray-200 min-h-screen">
      <nav className="mt-8 px-4">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href
            return (
              <li key={item.name}>
                <Link
                  to={item.href}
                  className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                    isActive ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <item.icon
                    className={`mr-3 h-5 w-5 ${isActive ? "text-blue-500" : "text-gray-400 group-hover:text-gray-500"}`}
                  />
                  {item.name}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}

export default Sidebar
