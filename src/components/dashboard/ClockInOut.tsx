'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useMutation, useQuery } from '@apollo/client'
import { Card, Button, Typography, Space, Input, Alert, Spin, Select, message } from 'antd'
import { ClockCircleOutlined, EnvironmentOutlined, WarningOutlined } from '@ant-design/icons'
import { GET_USER_SHIFTS, CREATE_SHIFT, END_SHIFT, GET_LOCATIONS } from '@/lib/graphql/queries'
import { Shift, CreateShiftInput, EndShiftInput, Location } from '@/lib/graphql/types'

const { TextArea } = Input
const { Text, Title } = Typography
const { Option } = Select

export default function ClockInOut() {
  const { profile } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [currentLocation, setCurrentLocation] = useState<GeolocationPosition | null>(null)
  const [locationError, setLocationError] = useState<string | null>(null)
  const [selectedLocationId, setSelectedLocationId] = useState<string>('')
  const [clockInNote, setClockInNote] = useState('')
  const [clockOutNote, setClockOutNote] = useState('')

  // GraphQL queries and mutations
  const { data: shiftsData, loading: shiftsLoading, refetch: refetchShifts } = useQuery(GET_USER_SHIFTS, {
    variables: { userId: profile?.id || '' },
    skip: !profile,
  })

  const { data: locationsData } = useQuery(GET_LOCATIONS)

  const [createShift] = useMutation(CREATE_SHIFT, {
    onCompleted: () => {
      message.success('Clocked in successfully!')
      refetchShifts()
      setClockInNote('')
    },
    onError: (error) => {
      message.error(`Failed to clock in: ${error.message}`)
    }
  })

  const [endShift] = useMutation(END_SHIFT, {
    onCompleted: () => {
      message.success('Clocked out successfully!')
      refetchShifts()
      setClockOutNote('')
    },
    onError: (error) => {
      message.error(`Failed to clock out: ${error.message}`)
    }
  })

  const activeShift = shiftsData?.userShifts?.find((shift: Shift) => shift.status === 'ACTIVE')
  const locations: Location[] = locationsData?.locations || []

  useEffect(() => {
    getCurrentLocation()
  }, [])

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation(position)
          setLocationError(null)
        },
        (error) => {
          setLocationError('Unable to get your location. Please enable location services.')
          console.error('Location error:', error)
        }
      )
    } else {
      setLocationError('Geolocation is not supported by this browser.')
    }
  }

  const checkLocationPermission = (location: Location) => {
    if (!currentLocation) return false
    
    const distance = calculateDistance(
      currentLocation.coords.latitude,
      currentLocation.coords.longitude,
      location.latitude,
      location.longitude
    )
    
    return distance <= location.radius
  }

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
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

  const handleClockIn = async () => {
    if (!currentLocation) {
      message.error('Location required. Please enable location services to clock in.')
      return
    }

    if (!selectedLocationId) {
      message.error('Please select a work location.')
      return
    }

    const selectedLocation = locations.find(loc => loc.id === selectedLocationId)
    if (!selectedLocation) {
      message.error('Invalid location selected.')
      return
    }

    if (!checkLocationPermission(selectedLocation)) {
      message.error('You are outside the allowed perimeter for this location.')
      return
    }

    setIsLoading(true)
    try {
      const input: CreateShiftInput = {
        locationId: selectedLocationId,
        notes: clockInNote || undefined,
        clockInLat: currentLocation.coords.latitude,
        clockInLng: currentLocation.coords.longitude,
      }

      await createShift({ variables: { input } })
    } catch (error) {
      console.error('Error clocking in:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleClockOut = async () => {
    if (!activeShift || !currentLocation) {
      message.error('Unable to clock out. Please ensure location services are enabled.')
      return
    }

    setIsLoading(true)
    try {
      const input: EndShiftInput = {
        notes: clockOutNote || undefined,
        clockOutLat: currentLocation.coords.latitude,
        clockOutLng: currentLocation.coords.longitude,
      }

      await endShift({ 
        variables: { 
          shiftId: activeShift.id, 
          input 
        } 
      })
    } catch (error) {
      console.error('Error clocking out:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatDuration = (startTime: string) => {
    const start = new Date(startTime)
    const now = new Date()
    const diff = now.getTime() - start.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    return `${hours}h ${minutes}m`
  }

  if (shiftsLoading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>
            <Text type="secondary">Loading shift data...</Text>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <div style={{ padding: '16px' }}>
        <Title level={4} style={{ marginBottom: '16px', display: 'flex', alignItems: 'center' }}>
          <ClockCircleOutlined style={{ marginRight: '8px' }} />
          Clock In/Out
        </Title>
        <Text type="secondary" style={{ display: 'block', marginBottom: '24px' }}>
          Track your work hours with location verification
        </Text>

        {locationError && (
          <Alert
            message="Location Error"
            description={locationError}
            type="warning"
            icon={<WarningOutlined />}
            style={{ marginBottom: '16px' }}
            showIcon
          />
        )}

        {activeShift ? (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <Alert
              message="Currently Clocked In"
              description={
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                    <EnvironmentOutlined style={{ marginRight: '4px' }} />
                    <Text>{activeShift.location?.name}</Text>
                  </div>
                  <div>Started: {new Date(activeShift.clockIn).toLocaleTimeString()}</div>
                  <div>Duration: {formatDuration(activeShift.clockIn)}</div>
                </div>
              }
              type="success"
              showIcon
            />

            <TextArea
              placeholder="Add a note about your shift end (optional)"
              value={clockOutNote}
              onChange={(e) => setClockOutNote(e.target.value)}
              rows={3}
            />

            <Button
              type="primary"
              danger
              onClick={handleClockOut}
              loading={isLoading}
              disabled={!!locationError}
              size="large"
              block
              icon={<ClockCircleOutlined />}
            >
              Clock Out
            </Button>
          </Space>
        ) : (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <Text type="secondary">
              You are not currently clocked in. Select a location and click the button below to start your shift.
            </Text>

            <Select
              placeholder="Select work location"
              value={selectedLocationId}
              onChange={setSelectedLocationId}
              style={{ width: '100%' }}
              size="large"
            >
              {locations.map((location) => (
                <Option key={location.id} value={location.id}>
                  {location.name} - {location.address}
                </Option>
              ))}
            </Select>

            <TextArea
              placeholder="Add a note about your shift start (optional)"
              value={clockInNote}
              onChange={(e) => setClockInNote(e.target.value)}
              rows={3}
            />

            <Button
              type="primary"
              onClick={handleClockIn}
              loading={isLoading}
              disabled={!!locationError || !selectedLocationId}
              size="large"
              block
              icon={<ClockCircleOutlined />}
            >
              Clock In
            </Button>
          </Space>
        )}

        {currentLocation && (
          <div style={{ marginTop: '16px', fontSize: '12px', color: '#8c8c8c' }}>
            Location: {currentLocation.coords.latitude.toFixed(6)}, {currentLocation.coords.longitude.toFixed(6)}
          </div>
        )}
      </div>
    </Card>
  )
}
