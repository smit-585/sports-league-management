"use client"
import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

const PrivateRoute = ({ requiredRole }) => {
  const { currentUser, loading } = useAuth()

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>
  }

  if (!currentUser) {
    return <Navigate to="/login" />
  }

  if (requiredRole && currentUser.role !== requiredRole) {
    return <Navigate to="/unauthorized" />
  }

  return <Outlet />
}

export default PrivateRoute
