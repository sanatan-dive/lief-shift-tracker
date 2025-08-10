import { gql } from '@apollo/client'

export const GET_CURRENT_USER = gql`
  query GetCurrentUser {
    currentUser {
      id
      email
      name
      role
    }
  }
`

export const GET_USER_SHIFTS = gql`
  query GetUserShifts($userId: String!) {
    userShifts(userId: $userId) {
      id
      status
      clockIn
      clockOut
      duration
      notes
      location {
        id
        name
        address
      }
    }
  }
`

export const GET_ALL_SHIFTS = gql`
  query GetAllShifts {
    allShifts {
      id
      status
      clockIn
      clockOut
      duration
      notes
      user {
        id
        name
        email
      }
      location {
        id
        name
        address
      }
    }
  }
`

export const GET_LOCATIONS = gql`
  query GetLocations {
    locations {
      id
      name
      address
      latitude
      longitude
      radius
      isActive
    }
  }
`

export const CREATE_SHIFT = gql`
  mutation CreateShift($input: CreateShiftInput!) {
    createShift(input: $input) {
      id
      status
      clockIn
      location {
        id
        name
      }
    }
  }
`

export const END_SHIFT = gql`
  mutation EndShift($shiftId: String!, $input: EndShiftInput!) {
    endShift(shiftId: $shiftId, input: $input) {
      id
      status
      clockOut
      duration
    }
  }
`

export const CREATE_LOCATION = gql`
  mutation CreateLocation($input: CreateLocationInput!) {
    createLocation(input: $input) {
      id
      name
      address
      latitude
      longitude
      radius
    }
  }
`

// Advanced Analytics Queries
export const GET_ANALYTICS_DATA = gql`
  query GetAnalyticsData($startDate: String!, $endDate: String!, $locationId: String) {
    analyticsData(startDate: $startDate, endDate: $endDate, locationId: $locationId) {
      date
      hours
      staff
      location
      userId
    }
    locations {
      id
      name
    }
  }
`

// Export Data Queries
export const GET_EXPORT_DATA = gql`
  query GetExportData($startDate: String!, $endDate: String!, $locationId: String, $role: String) {
    exportData(startDate: $startDate, endDate: $endDate, locationId: $locationId, role: $role) {
      shifts {
        id
        user {
          name
          email
          role
        }
        location {
          name
          address
        }
        clockIn
        clockOut
        duration
        notes
        status
      }
      users {
        id
        name
        email
        role
        totalHours
        shiftsCount
      }
      locations {
        id
        name
        address
        totalShifts
        totalHours
      }
    }
    locations {
      id
      name
    }
  }
`

// User Management Queries
export const GET_ALL_USERS = gql`
  query GetAllUsers {
    users {
      id
      email
      name
      role
      createdAt
      updatedAt
      isActive
      lastLogin
      totalHoursWorked
      shiftsThisMonth
      shifts {
        id
        status
        clockIn
        clockOut
        location {
          name
        }
      }
    }
  }
`

export const UPDATE_USER_ROLE = gql`
  mutation UpdateUserRole($userId: String!, $role: String!) {
    updateUserRole(userId: $userId, role: $role) {
      id
      role
    }
  }
`

export const DELETE_USER = gql`
  mutation DeleteUser($userId: String!) {
    deleteUser(userId: $userId)
  }
`

export const CREATE_USER = gql`
  mutation CreateUser($input: CreateUserInput!) {
    createUser(input: $input) {
      id
      email
      name
      role
    }
  }
`
