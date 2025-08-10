'use client'

import React, { createContext, useContext } from 'react'
import { useUser, UserProvider } from '@auth0/nextjs-auth0/client'

interface Profile {
  id: string
  email: string
  full_name: string | null
  role: 'manager' | 'care_worker'
}

interface AuthContextType {
  user: unknown
  profile: Profile | null
  loading: boolean
  isAuthenticated: boolean
  error?: Error
  loginWithRedirect: () => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, error, isLoading } = useUser()
  
  // In a real implementation, you would fetch the profile from your GraphQL backend
  // For now, we'll create a mock profile based on Auth0 user data
  const profile: Profile | null = user ? {
    id: user.sub || '',
    email: user.email || '',
    full_name: user.name || null,
    role: (user['custom:role'] as 'manager' | 'care_worker') || 'care_worker' // Custom claim from Auth0
  } : null

  const loginWithRedirect = () => {
    window.location.href = '/api/auth/login'
  }

  const logout = () => {
    window.location.href = '/api/auth/logout'
  }

  const value = {
    user,
    profile,
    loading: isLoading,
    isAuthenticated: !!user,
    error,
    loginWithRedirect,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Wrapper component that includes Auth0 UserProvider
export const AppAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <UserProvider>
      <AuthProvider>
        {children}
      </AuthProvider>
    </UserProvider>
  )
}
