export interface User {
  id: string
  email: string
  name?: string
  role: 'MANAGER' | 'CARE_WORKER'
}

export interface Location {
  id: string
  name: string
  address: string
  latitude: number
  longitude: number
  radius: number
  isActive: boolean
}

export interface Shift {
  id: string
  userId: string
  locationId: string
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED'
  clockIn: string
  clockOut?: string
  notes?: string
  clockInLat?: number
  clockInLng?: number
  clockOutLat?: number
  clockOutLng?: number
  duration?: number
  user?: User
  location?: Location
}

export interface CreateShiftInput {
  locationId: string
  notes?: string
  clockInLat?: number
  clockInLng?: number
}

export interface EndShiftInput {
  notes?: string
  clockOutLat?: number
  clockOutLng?: number
}

export interface CreateLocationInput {
  name: string
  address: string
  latitude: number
  longitude: number
  radius?: number
}
