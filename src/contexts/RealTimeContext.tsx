'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { notification, message } from 'antd'
import { ClockCircleOutlined, EnvironmentOutlined, UserOutlined } from '@ant-design/icons'

interface RealTimeEvent {
  type: 'SHIFT_START' | 'SHIFT_END' | 'LOCATION_ENTER' | 'LOCATION_EXIT' | 'SYSTEM_UPDATE'
  userId: string
  userName: string
  locationName?: string
  timestamp: string
  data?: any
}

interface RealTimeContextType {
  isConnected: boolean
  events: RealTimeEvent[]
  sendEvent: (event: RealTimeEvent) => void
  clearEvents: () => void
}

const RealTimeContext = createContext<RealTimeContextType | undefined>(undefined)

interface RealTimeProviderProps {
  children: ReactNode
}

export function RealTimeProvider({ children }: RealTimeProviderProps) {
  const [isConnected, setIsConnected] = useState(false)
  const [events, setEvents] = useState<RealTimeEvent[]>([])
  const [ws, setWs] = useState<WebSocket | null>(null)

  useEffect(() => {
    // In a real implementation, you would connect to a WebSocket server
    // For demo purposes, we'll simulate real-time events
    const simulateRealTimeEvents = () => {
      const eventTypes: RealTimeEvent['type'][] = [
        'SHIFT_START', 'SHIFT_END', 'LOCATION_ENTER', 'LOCATION_EXIT'
      ]
      
      const users = [
        'Dr. Sarah Johnson', 'Nurse Mike Chen', 'Dr. Emily Davis', 'Nurse Alex Rodriguez'
      ]
      
      const locations = [
        'Emergency Department', 'ICU Ward', 'General Medicine', 'Pediatrics'
      ]

      setInterval(() => {
        if (Math.random() > 0.7) { // 30% chance of event
          const event: RealTimeEvent = {
            type: eventTypes[Math.floor(Math.random() * eventTypes.length)],
            userId: `user_${Math.floor(Math.random() * 1000)}`,
            userName: users[Math.floor(Math.random() * users.length)],
            locationName: locations[Math.floor(Math.random() * locations.length)],
            timestamp: new Date().toISOString(),
          }
          
          sendEvent(event)
        }
      }, 5000) // Every 5 seconds
    }

    // Simulate WebSocket connection
    const connectWebSocket = () => {
      try {
        // In real implementation: const socket = new WebSocket('ws://localhost:3001/realtime')
        setIsConnected(true)
        simulateRealTimeEvents()
        
        // Simulate connection
        setTimeout(() => {
          message.success('Real-time updates connected')
        }, 1000)
        
      } catch (error) {
        console.error('WebSocket connection failed:', error)
        setIsConnected(false)
      }
    }

    connectWebSocket()

    return () => {
      if (ws) {
        ws.close()
      }
    }
  }, [])

  const sendEvent = (event: RealTimeEvent) => {
    setEvents(prev => [event, ...prev.slice(0, 49)]) // Keep last 50 events
    
    // Show notification for important events
    showEventNotification(event)
  }

  const showEventNotification = (event: RealTimeEvent) => {
    const getEventConfig = (event: RealTimeEvent) => {
      switch (event.type) {
        case 'SHIFT_START':
          return {
            message: 'Shift Started',
            description: `${event.userName} clocked in at ${event.locationName}`,
            icon: <ClockCircleOutlined style={{ color: '#52c41a' }} />,
            placement: 'topRight' as const,
            duration: 4
          }
        case 'SHIFT_END':
          return {
            message: 'Shift Ended',
            description: `${event.userName} clocked out from ${event.locationName}`,
            icon: <ClockCircleOutlined style={{ color: '#faad14' }} />,
            placement: 'topRight' as const,
            duration: 4
          }
        case 'LOCATION_ENTER':
          return {
            message: 'Location Check-in',
            description: `${event.userName} entered ${event.locationName}`,
            icon: <EnvironmentOutlined style={{ color: '#1890ff' }} />,
            placement: 'topRight' as const,
            duration: 3
          }
        case 'LOCATION_EXIT':
          return {
            message: 'Location Check-out',
            description: `${event.userName} left ${event.locationName}`,
            icon: <EnvironmentOutlined style={{ color: '#ff4d4f' }} />,
            placement: 'topRight' as const,
            duration: 3
          }
        default:
          return {
            message: 'System Update',
            description: 'System has been updated',
            icon: <UserOutlined />,
            placement: 'topRight' as const,
            duration: 2
          }
      }
    }

    const config = getEventConfig(event)
    notification.open(config)

    // Send push notification if supported
    if ('serviceWorker' in navigator && 'Notification' in window) {
      navigator.serviceWorker.ready.then(registration => {
        if (Notification.permission === 'granted') {
          registration.showNotification(config.message, {
            body: config.description,
            icon: '/icons/icon-192x192.png',
            badge: '/icons/icon-72x72.png',
            tag: event.type,
            data: {
              event,
              url: '/dashboard'
            }
          } as any)
        }
      })
    }
  }

  const clearEvents = () => {
    setEvents([])
  }

  const value: RealTimeContextType = {
    isConnected,
    events,
    sendEvent,
    clearEvents
  }

  return (
    <RealTimeContext.Provider value={value}>
      {children}
    </RealTimeContext.Provider>
  )
}

export function useRealTime() {
  const context = useContext(RealTimeContext)
  if (context === undefined) {
    throw new Error('useRealTime must be used within a RealTimeProvider')
  }
  return context
}
