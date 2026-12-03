import React, { createContext, useContext, useState, useEffect } from 'react'
import type { User } from '../types'
import { api, setToken, clearToken, getToken } from '../api/client'

const DEFAULT_HOSPITALS: Record<number, string> = {
  1: 'Metropolitan Health Network (HOSP_METRO)',
  2: 'St. Jude Cardiac Center (HOSP_STJUDE)',
  3: 'Apex Cardiac Research Center (HOSP_APEX)',
}

function normalizeUser(rawUser: User | null): User | null {
  if (!rawUser) return null
  let hospital_name = rawUser.hospital_name
  if (!hospital_name && rawUser.hospital_id && DEFAULT_HOSPITALS[rawUser.hospital_id]) {
    hospital_name = DEFAULT_HOSPITALS[rawUser.hospital_id]
  }
  return {
    ...rawUser,
    hospital_name,
  }
}

interface AuthContextType {
  user: User | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<User>
  register: (data: {
    email: string
    password: string
    full_name: string
    role?: string
    hospital_id?: number | null
  }) => Promise<User>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem('fl_user')
      return stored ? normalizeUser(JSON.parse(stored)) : null
    } catch {
      return null
    }
  })
  const [token, setAuthToken] = useState<string | null>(getToken())
  const [isLoading, setIsLoading] = useState<boolean>(!user && !!getToken())

  useEffect(() => {
    async function loadUser() {
      const storedToken = getToken()
      if (storedToken) {
        try {
          const profile = await api.getMe()
          const normalized = normalizeUser(profile)
          setUser(normalized)
          setAuthToken(storedToken)
          if (normalized) {
            localStorage.setItem('fl_user', JSON.stringify(normalized))
          }
        } catch (err) {
          console.warn('Session check failed or expired:', err)
          // If we had a locally cached user, don't abruptly destroy session unless 401
          const errString = String(err)
          if (errString.includes('401') || errString.includes('403')) {
            clearToken()
            localStorage.removeItem('fl_user')
            setUser(null)
            setAuthToken(null)
          }
        }
      } else {
        localStorage.removeItem('fl_user')
        setUser(null)
      }
      setIsLoading(false)
    }
    loadUser()
  }, [])

  const login = async (email: string, password: string): Promise<User> => {
    setIsLoading(true)
    try {
      const res = await api.login({ email, password })
      const normalized = normalizeUser(res.user) || res.user
      setToken(res.access_token)
      setAuthToken(res.access_token)
      setUser(normalized)
      localStorage.setItem('fl_user', JSON.stringify(normalized))
      return normalized
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (data: {
    email: string
    password: string
    full_name: string
    role?: string
    hospital_id?: number | null
  }): Promise<User> => {
    setIsLoading(true)
    try {
      const res = await api.register(data)
      const normalized = normalizeUser(res.user) || res.user
      setToken(res.access_token)
      setAuthToken(res.access_token)
      setUser(normalized)
      localStorage.setItem('fl_user', JSON.stringify(normalized))
      return normalized
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    clearToken()
    localStorage.removeItem('fl_user')
    setAuthToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
