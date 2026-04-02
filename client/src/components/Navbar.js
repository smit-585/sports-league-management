"use client"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

const Navbar = () => {
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <nav className="bg-blue-600 text-white p-4">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold">
          Cricket Tournament Manager
        </Link>
        <div className="flex items-center space-x-4">
          {currentUser ? (
            <>
              <Link to="/tournaments" className="hover:text-blue-200">
                Tournaments
              </Link>
              {currentUser.role === "admin" ? (
                <Link to="/admin" className="hover:text-blue-200">
                  Admin Panel
                </Link>
              ) : (
                <Link to="/dashboard" className="hover:text-blue-200">
                  Dashboard
                </Link>
              )}
              <span className="text-blue-200">
                Welcome, {currentUser.username} ({currentUser.role})
              </span>
              <button onClick={handleLogout} className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-blue-200">
                Login
              </Link>
              <Link to="/register" className="bg-blue-500 hover:bg-blue-700 text-white px-3 py-1 rounded">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
