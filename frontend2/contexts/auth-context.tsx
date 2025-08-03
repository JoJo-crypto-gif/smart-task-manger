"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"

interface User {
  id: string
  email: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<boolean>
  signup: (email: string, password: string) => Promise<boolean>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const API_BASE_URL = "http://localhost:4000"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  // Check for existing session on mount
  useEffect(() => {
    const savedToken = localStorage.getItem("token")
    const savedUser = localStorage.getItem("user")

    if (savedToken && savedUser) {
      setToken(savedToken)
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()
      console.log("Login response:", data) // Debug log

      if (!response.ok) {
        toast({
          title: "Login Failed",
          description: data.error || "Invalid credentials",
          variant: "destructive",
        })
        return false
      }

      // Store user and token
      const userData = {
        id: data.user.id,
        email: data.user.email,
      }

      console.log("Setting user data:", userData) // Debug log
      console.log("Setting token:", data.session.access_token) // Debug log

      setUser(userData)
      setToken(data.session.access_token)
      localStorage.setItem("token", data.session.access_token)
      localStorage.setItem("user", JSON.stringify(userData))

      toast({
        title: "Success",
        description: "Logged in successfully",
      })

      return true
    } catch (error) {
      console.error("Login error:", error) // Debug log
      toast({
        title: "Error",
        description: "Network error during login",
        variant: "destructive",
      })
      return false
    }
  }

  const signup = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()
      console.log("Signup response:", data) // Debug log

      if (!response.ok) {
        toast({
          title: "Signup Failed",
          description: data.error || "Failed to create account",
          variant: "destructive",
        })
        return false
      }

      // Handle different signup scenarios
      if (data.user && data.session) {
        // Auto-logged in
        const userData = {
          id: data.user.id,
          email: data.user.email,
        }

        console.log("Auto-login after signup:", userData) // Debug log

        setUser(userData)
        setToken(data.session.access_token)
        localStorage.setItem("token", data.session.access_token)
        localStorage.setItem("user", JSON.stringify(userData))

        toast({
          title: "Success",
          description: "Account created and logged in successfully",
        })
      } else {
        // Email confirmation required
        toast({
          title: "Success",
          description: "Account created! Please check your email to confirm your account.",
        })
      }

      return true
    } catch (error) {
      console.error("Signup error:", error) // Debug log
      toast({
        title: "Error",
        description: "Network error during signup",
        variant: "destructive",
      })
      return false
    }
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem("token")
    localStorage.removeItem("user")

    toast({
      title: "Success",
      description: "Logged out successfully",
    })
  }

  return <AuthContext.Provider value={{ user, token, login, signup, logout, loading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
