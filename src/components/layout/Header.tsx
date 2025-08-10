'use client'

import { useAuth } from '@/contexts/AuthContext'
import { Button, Typography, Space } from 'antd'
import { LogoutOutlined, UserOutlined } from '@ant-design/icons'

const { Text, Title } = Typography

export default function Header() {
  const { profile, logout } = useAuth()

  return (
    <header style={{ 
      borderBottom: '1px solid #f0f0f0', 
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(8px)',
      padding: '16px 0'
    }}>
      <div style={{ 
        maxWidth: '1200px', 
        margin: '0 auto', 
        padding: '0 16px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Title level={2} style={{ margin: 0, color: '#1890ff' }}>
            Lief Shift Tracker
          </Title>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {profile && (
            <Space size="middle">
              <Space>
                <UserOutlined />
                <Text strong>{profile.full_name}</Text>
                <Text type="secondary">({profile.role.replace('_', ' ')})</Text>
              </Space>
              
              <Button
                type="primary"
                ghost
                size="small"
                onClick={logout}
                icon={<LogoutOutlined />}
              >
                Logout
              </Button>
            </Space>
          )}
        </div>
      </div>
    </header>
  )
}
