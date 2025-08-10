'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { message, notification } from 'antd'
import { EnvironmentOutlined, ClockCircleOutlined } from '@ant-design/icons'
import { useAuth } from './AuthContext'

interface Location {
  id: string
  name: string
  latitude: number
  longitude: number
  radius: number
}

interface GeofenceEvent {
  type: 'ENTER' | 'EXIT'
  location: Location
  timestamp: Date
  coordinates: { latitude: number; longitude: number }
}

interface LocationContextType {
  currentLocation: GeolocationPosition | null
  nearbyLocations: Location[]
  isInsideAnyLocation: boolean
  watchId: number | null
  geofenceEvents: GeofenceEvent[]
  requestLocationPermission: () => Promise<boolean>
  startLocationTracking: () => void
  stopLocationTracking: () => void
}

const LocationContext = createContext<LocationContextType | undefined>(undefined)

interface LocationProviderProps {
  children: ReactNode
  locations: Location[]
}

export function LocationProvider({ children, locations }: LocationProviderProps) {
  const { profile } = useAuth()
  const [currentLocation, setCurrentLocation] = useState<GeolocationPosition | null>(null)
  const [nearbyLocations, setNearbyLocations] = useState<Location[]>([])
  const [isInsideAnyLocation, setIsInsideAnyLocation] = useState(false)
  const [watchId, setWatchId] = useState<number | null>(null)
  const [geofenceEvents, setGeofenceEvents] = useState<GeofenceEvent[]>([])
  const [previousNearbyLocations, setPreviousNearbyLocations] = useState<Location[]>([])

  // Calculate distance between two coordinates (Haversine formula)
  const calculateDistance = (
    lat1: number, lon1: number, 
    lat2: number, lon2: number
  ): number => {
    const R = 6371e3 // Earth's radius in meters
    const φ1 = lat1 * Math.PI/180
    const φ2 = lat2 * Math.PI/180
    const Δφ = (lat2-lat1) * Math.PI/180
    const Δλ = (lon2-lon1) * Math.PI/180

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))

    return R * c
  }

  // Check if user is within any location's geofence
  const checkGeofences = (position: GeolocationPosition) => {
    const { latitude, longitude } = position.coords
    const currentNearbyLocations: Location[] = []

    locations.forEach(location => {
      const distance = calculateDistance(
        latitude, longitude,
        location.latitude, location.longitude
      )

      if (distance <= location.radius) {
        currentNearbyLocations.push(location)
      }
    })

    // Check for geofence entry/exit events
    const enteredLocations = currentNearbyLocations.filter(
      loc => !previousNearbyLocations.some(prev => prev.id === loc.id)
    )

    const exitedLocations = previousNearbyLocations.filter(
      loc => !currentNearbyLocations.some(current => current.id === loc.id)
    )

    // Handle geofence enter events
    enteredLocations.forEach(location => {
      const event: GeofenceEvent = {
        type: 'ENTER',
        location,
        timestamp: new Date(),
        coordinates: { latitude, longitude }
      }
      
      setGeofenceEvents(prev => [event, ...prev.slice(0, 49)])
      handleGeofenceEnter(location)
    })

    // Handle geofence exit events
    exitedLocations.forEach(location => {
      const event: GeofenceEvent = {
        type: 'EXIT',
        location,
        timestamp: new Date(),
        coordinates: { latitude, longitude }
      }
      
      setGeofenceEvents(prev => [event, ...prev.slice(0, 49)])
      handleGeofenceExit(location)
    })

    setNearbyLocations(currentNearbyLocations)
    setIsInsideAnyLocation(currentNearbyLocations.length > 0)
    setPreviousNearbyLocations(currentNearbyLocations)
  }

  const handleGeofenceEnter = (location: Location) => {
    console.log(`Entered geofence: ${location.name}`)
    
    // Show notification
    notification.open({
      message: 'Location Detected',
      description: `You've entered ${location.name}. Would you like to clock in?`,
      icon: <EnvironmentOutlined style={{ color: '#52c41a' }} />,
      placement: 'topRight',
      duration: 8,
      btn: (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            onClick={() => {
              // Navigate to clock in
              window.location.hash = '#/dashboard?tab=clock'
              notification.destroy()
            }}
            style={{
              background: '#1890ff',
              color: 'white',
              border: 'none',
              padding: '4px 12px',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Clock In
          </button>
          <button 
            onClick={() => notification.destroy()}
            style={{
              background: 'transparent',
              border: '1px solid #d9d9d9',
              padding: '4px 12px',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Dismiss
          </button>
        </div>
      )
    })

    // Send push notification if supported
    if ('serviceWorker' in navigator && 'Notification' in window) {
      navigator.serviceWorker.ready.then(registration => {
        if (Notification.permission === 'granted') {
          registration.showNotification('Clock In Reminder', {
            body: `You've entered ${location.name}. Don't forget to clock in!`,
            icon: '/icons/icon-192x192.png',
            badge: '/icons/icon-72x72.png',
            tag: 'geofence-enter',
            data: {
              type: 'geofence-enter',
              locationId: location.name,
              url: '/dashboard?tab=clock'
            }
          } as any)
        }
      })
    }

    // Vibrate if supported
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200])
    }
  }

  const handleGeofenceExit = (location: Location) => {
    console.log(`Exited geofence: ${location.name}`)
    
    // Check if user has an active shift at this location
    // In a real implementation, you would check the shift status from your API
    const hasActiveShift = Math.random() > 0.5 // Simulate 50% chance of active shift
    
    if (hasActiveShift) {
      notification.open({
        message: 'Clock Out Reminder',
        description: `You've left ${location.name}. Don't forget to clock out!`,
        icon: <ClockCircleOutlined style={{ color: '#faad14' }} />,
        placement: 'topRight',
        duration: 8,
        btn: (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => {
                // Navigate to clock out
                window.location.hash = '#/dashboard?tab=clock'
                notification.destroy()
              }}
              style={{
                background: '#faad14',
                color: 'white',
                border: 'none',
                padding: '4px 12px',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Clock Out
            </button>
            <button 
              onClick={() => notification.destroy()}
              style={{
                background: 'transparent',
                border: '1px solid #d9d9d9',
                padding: '4px 12px',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Dismiss
            </button>
          </div>
        )
      })

      // Send push notification
      if ('serviceWorker' in navigator && 'Notification' in window) {
        navigator.serviceWorker.ready.then(registration => {
          if (Notification.permission === 'granted') {
            registration.showNotification('Clock Out Reminder', {
              body: `You've left ${location.name}. Remember to clock out!`,
              icon: '/icons/icon-192x192.png',
              badge: '/icons/icon-72x72.png',
              tag: 'geofence-exit',
              data: {
                type: 'geofence-exit',
                locationId: location.name,
                url: '/dashboard?tab=clock'
              }
            } as any)
          }
        })
      }
    }

    // Vibrate
    if ('vibrate' in navigator) {
      navigator.vibrate([100, 50, 100])
    }
  }

  const requestLocationPermission = async (): Promise<boolean> => {
    if (!navigator.geolocation) {
      message.error('Geolocation is not supported by this browser.')
      return false
    }

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        })
      })

      setCurrentLocation(position)
      checkGeofences(position)
      message.success('Location permission granted!')
      return true
    } catch (error) {
      console.error('Location permission denied:', error)
      message.error('Location permission is required for automatic clock in/out.')
      return false
    }
  }

  const startLocationTracking = () => {
    if (!navigator.geolocation) {
      message.error('Geolocation is not supported by this browser.')
      return
    }

    if (watchId) {
      message.info('Location tracking is already active.')
      return
    }

    const id = navigator.geolocation.watchPosition(
      (position) => {
        setCurrentLocation(position)
        checkGeofences(position)
      },
      (error) => {
        console.error('Location tracking error:', error)
        message.error('Failed to track location. Please check your location settings.')
      },
      {
        enableHighAccuracy: true,
        timeout: 30000,
        maximumAge: 60000
      }
    )

    setWatchId(id)
    message.success('Location tracking started!')
  }

  const stopLocationTracking = () => {
    if (watchId) {
      navigator.geolocation.clearWatch(watchId)
      setWatchId(null)
      message.info('Location tracking stopped.')
    }
  }

  // Auto-start location tracking if user is logged in
  useEffect(() => {
    if (profile) {
      requestLocationPermission().then(success => {
        if (success) {
          startLocationTracking()
        }
      })
    }

    return () => {
      stopLocationTracking()
    }
  }, [profile])

  const value: LocationContextType = {
    currentLocation,
    nearbyLocations,
    isInsideAnyLocation,
    watchId,
    geofenceEvents,
    requestLocationPermission,
    startLocationTracking,
    stopLocationTracking
  }

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  )
}

export function useLocation() {
  const context = useContext(LocationContext)
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider')
  }
  return context
}
