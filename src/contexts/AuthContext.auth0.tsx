'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { useUser, UserProvider } from '@auth0/nextjs-auth0/client'
import { toast } from 'sonner'

interface Profile {
  id: string
  email: string
  name: string | null
  role: 'MANAGER' | 'CARE_WORKER'
  picture?: string
}

interface AuthContextType {
  user: object | null
  profile: Profile | null
  loading: boolean
  isAuthenticated: boolean
  error?: Error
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
  const [profile, setProfile] = useState<Profile | null>(null)
  
  useEffect(() => {
    if (user) {
      // Transform Auth0 user to our Profile interface
      const userProfile: Profile = {
        id: user.sub || '',
        email: user.email || '',
        name: user.name || null,
        role: (user['https://liefshift.com/role'] as 'MANAGER' | 'CARE_WORKER') || 'CARE_WORKER',
        picture: user.picture || undefined,
      }
      setProfile(userProfile)
      
      // Show welcome message
      toast.success('Welcome back!', {
        description: `Hello ${user.name || user.email}`,
      })
    } else {
      setProfile(null)
    }
  }, [user])

  const value = {
    user: user || null,
    profile,
    loading: isLoading,
    isAuthenticated: !!user,
    error,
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
