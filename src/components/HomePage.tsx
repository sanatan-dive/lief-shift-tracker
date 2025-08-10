'use client'

import { useAuth } from '@/contexts/AuthContext'
import { Spin } from 'antd'
import AuthForm from '@/components/auth/AuthForm'
import Dashboard from '@/components/Dashboard'

export default function HomePage() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        backgroundColor: '#f5f5f5'
      }}>
        <Spin size="large" />
      </div>
    )
  }

  return user ? <Dashboard /> : <AuthForm />
}
