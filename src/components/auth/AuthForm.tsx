'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Button, Card, Typography, Space } from 'antd'
import { GoogleOutlined, MailOutlined } from '@ant-design/icons'

const { Title, Text } = Typography

export default function AuthForm() {
  const { loginWithRedirect } = useAuth()
  const [isLoading, setIsLoading] = useState(false)

  const handleGoogleLogin = async () => {
    setIsLoading(true)
    try {
      loginWithRedirect()
    } catch (error) {
      console.error('Login error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleEmailLogin = async () => {
    setIsLoading(true)
    try {
      loginWithRedirect()
    } catch (error) {
      console.error('Login error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: '#f5f5f5',
      padding: '20px'
    }}>
      <div style={{ width: '100%', maxWidth: '400px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Title level={1} style={{ color: '#1890ff', marginBottom: '8px' }}>
            Lief Shift Tracker
          </Title>
          <Text type="secondary">Healthcare workforce management</Text>
        </div>

        <Card 
          title="Welcome" 
          style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
        >
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <Text type="secondary">Sign in to access your account</Text>
          </div>
          
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            <Button 
              icon={<GoogleOutlined />}
              onClick={handleGoogleLogin} 
              size="large"
              block
              loading={isLoading}
            >
              Continue with Google
            </Button>
            
            <Button 
              icon={<MailOutlined />}
              onClick={handleEmailLogin} 
              type="primary"
              size="large"
              block
              loading={isLoading}
            >
              Continue with Email
            </Button>
          </Space>
        </Card>
      </div>
    </div>
  )
}
