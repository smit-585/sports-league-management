"use client"

import { createContext, useState, useEffect, useContext } from "react"
import { authService } from "../services/api"

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (token) {
      fetchCurrentUser()
    } else {
      setLoading(false)
    }
  }, [])

  const fetchCurrentUser = async () => {
    try {
      const response = await authService.getCurrentUser()
      setCurrentUser(response.data.user)
    } catch (error) {
      console.error("Error fetching current user:", error)
      localStorage.removeItem("token")
    } finally {
      setLoading(false)
    }
  }

  const login = async (credentials) => {
    try {
      setError(null)
      const response = await authService.login(credentials)
      localStorage.setItem("token", response.data.token)
      setCurrentUser(response.data.user)
      return response.data
    } catch (error) {
      setError(error.response?.data?.message || "Login failed")
      throw error
    }
  }

  const register = async (userData) => {
    try {
      setError(null)
      const response = await authService.register(userData)
      localStorage.setItem("token", response.data.token)
      setCurrentUser(response.data.user)
      return response.data
    } catch (error) {
      setError(error.response?.data?.message || "Registration failed")
      throw error
    }
  }

  const logout = () => {
    localStorage.removeItem("token")
    setCurrentUser(null)
  }

  const value = {
    currentUser,
    loading,
    error,
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
