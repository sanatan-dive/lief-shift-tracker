'use client'

import React from 'react'
import { Tabs } from 'antd'
import { 
  DashboardOutlined, 
  TeamOutlined, 
  EnvironmentOutlined, 
  BarChartOutlined,
  UserOutlined,
  FileTextOutlined,
  LineChartOutlined,
  BellOutlined
} from '@ant-design/icons'
import Analytics from '@/components/dashboard/Analytics'
import AdvancedAnalytics from '@/components/dashboard/AdvancedAnalytics'
import ClockInOut from '@/components/dashboard/ClockInOut'
import StaffList from '@/components/dashboard/StaffList'
import LocationManager from '@/components/dashboard/LocationManager'
import UserManagement from '@/components/dashboard/UserManagement'
import ExportReports from '@/components/dashboard/ExportReports'

// Extended Auth0 Profile interface
interface ExtendedProfile {
  nickname?: string
  given_name?: string
  family_name?: string
  email?: string
  picture?: string
  role?: string
}
import PWAInstall from '@/components/PWAInstall'
import { useAuth } from '@/contexts/AuthContext'
import { useRealTime } from '@/contexts/RealTimeContext'
import { useLocation } from '@/contexts/LocationContext'

export default function Dashboard() {
  const { profile } = useAuth()
  const { isConnected, events } = useRealTime()
  const { isInsideAnyLocation, nearbyLocations } = useLocation()

  const careWorkerTabs = [
    {
      key: 'clock',
      label: 'Clock In/Out',
      icon: <DashboardOutlined />,
      children: <ClockInOut />
    },
    {
      key: 'analytics',
      label: 'My Analytics',
      icon: <BarChartOutlined />,
      children: <Analytics />
    },
    {
      key: 'advanced-analytics',
      label: 'Advanced Charts',
      icon: <LineChartOutlined />,
      children: <AdvancedAnalytics />
    }
  ]

  const managerTabs = [
    {
      key: 'analytics',
      label: 'Dashboard',
      icon: <BarChartOutlined />,
      children: <Analytics />
    },
    {
      key: 'advanced-analytics',
      label: 'Advanced Analytics',
      icon: <LineChartOutlined />,
      children: <AdvancedAnalytics />
    },
    {
      key: 'staff',
      label: 'Staff',
      icon: <TeamOutlined />,
      children: <StaffList />
    },
    {
      key: 'locations',
      label: 'Locations',
      icon: <EnvironmentOutlined />,
      children: <LocationManager />
    },
    {
      key: 'users',
      label: 'User Management',
      icon: <UserOutlined />,
      children: <UserManagement />
    },
    {
      key: 'reports',
      label: 'Export Reports',
      icon: <FileTextOutlined />,
      children: <ExportReports />
    }
  ]

  const adminTabs = [
    ...managerTabs,
    {
      key: 'system',
      label: 'System Settings',
      icon: <BellOutlined />,
      children: (
        <div style={{ padding: '24px' }}>
          <h3>System Settings</h3>
          <p>Real-time Connection: {isConnected ? '✅ Connected' : '❌ Disconnected'}</p>
          <p>Recent Events: {events.length}</p>
          <p>Location Status: {isInsideAnyLocation ? '✅ Inside Geofence' : '❌ Outside Geofence'}</p>
          <p>Nearby Locations: {nearbyLocations.map(loc => loc.name).join(', ') || 'None'}</p>
        </div>
      )
    }
  ]

  const getTabsByRole = (role: string | undefined) => {
    switch (role) {
      case 'admin':
        return adminTabs
      case 'manager':
        return managerTabs
      default:
        return careWorkerTabs
    }
  }

  const tabs = getTabsByRole(profile?.role)

  return (
    <div className="dashboard-container">
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '16px',
        padding: '0 24px'
      }}>
        <div>
          <h2 style={{ margin: 0 }}>
            Welcome back, {(profile as ExtendedProfile)?.nickname || (profile as ExtendedProfile)?.given_name || profile?.email?.split('@')[0] || 'User'}
          </h2>
          <p style={{ margin: 0, color: '#666' }}>
            Role: {(profile as ExtendedProfile)?.role?.replace('_', ' ') || 'Care Worker'} • 
            Status: {isInsideAnyLocation ? ' Inside Facility' : ' Outside Facility'}
          </p>
        </div>
        <PWAInstall />
      </div>

      <Tabs
        defaultActiveKey={tabs[0]?.key}
        type="card"
        size="large"
        items={tabs}
        className="dashboard-tabs"
      />
    </div>
  )
}