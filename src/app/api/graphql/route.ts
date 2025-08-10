// src/app/api/graphql/route.ts
import { createYoga, createSchema } from 'graphql-yoga'
import { PrismaClient } from '@prisma/client'
import { CreateShiftInput, EndShiftInput, CreateLocationInput } from '@/lib/graphql/types'

const prisma = new PrismaClient()

// Define GraphQL schema
const schema = createSchema({
  typeDefs: `
    type User {
      id: String!
      email: String!
      name: String
      role: String!
      createdAt: String!
      updatedAt: String!
      isActive: Boolean!
      lastLogin: String
      totalHoursWorked: Float
      shiftsThisMonth: Int
      shifts: [Shift!]
    }

    type Location {
      id: String!
      name: String!
      address: String!
      latitude: Float!
      longitude: Float!
      radius: Int!
      isActive: Boolean!
      totalShifts: Int
      totalHours: Float
    }

    type Shift {
      id: String!
      userId: String!
      locationId: String!
      status: String!
      clockIn: String!
      clockOut: String
      notes: String
      clockInLat: Float
      clockInLng: Float
      clockOutLat: Float
      clockOutLng: Float
      duration: Int
      user: User
      location: Location
    }

    type AnalyticsDataPoint {
      date: String!
      hours: Float!
      staff: Int!
      location: String!
      userId: String!
    }

    type ExportShift {
      id: String!
      user: User!
      location: Location!
      clockIn: String!
      clockOut: String
      duration: Int
      notes: String
      status: String!
    }

    type ExportUser {
      id: String!
      name: String!
      email: String!
      role: String!
      totalHours: Float!
      shiftsCount: Int!
    }

    type ExportLocation {
      id: String!
      name: String!
      address: String!
      totalShifts: Int!
      totalHours: Float!
    }

    type ExportData {
      shifts: [ExportShift!]!
      users: [ExportUser!]!
      locations: [ExportLocation!]!
    }

    input CreateShiftInput {
      locationId: String!
      notes: String
      clockInLat: Float
      clockInLng: Float
    }

    input EndShiftInput {
      notes: String
      clockOutLat: Float
      clockOutLng: Float
    }

    input CreateLocationInput {
      name: String!
      address: String!
      latitude: Float!
      longitude: Float!
      radius: Int = 100
    }

    input CreateUserInput {
      email: String!
      name: String!
      role: String!
      password: String!
    }

    type Query {
      currentUser: User
      userShifts(userId: String!): [Shift!]!
      allShifts: [Shift!]!
      locations: [Location!]!
      users: [User!]!
      analyticsData(startDate: String!, endDate: String!, locationId: String): [AnalyticsDataPoint!]!
      exportData(startDate: String!, endDate: String!, locationId: String, role: String): ExportData!
    }

    type Mutation {
      createShift(input: CreateShiftInput!): Shift!
      endShift(shiftId: String!, input: EndShiftInput!): Shift!
      createLocation(input: CreateLocationInput!): Location!
      createUser(input: CreateUserInput!): User!
      updateUserRole(userId: String!, role: String!): User!
      deleteUser(userId: String!): Boolean!
    }
  `,
  resolvers: {
    Query: {
      currentUser: async () => ({
        id: 'mock-user-id',
        email: 'demo@example.com',
        name: 'Demo User',
        role: 'CARE_WORKER',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isActive: true,
        lastLogin: new Date().toISOString(),
        totalHoursWorked: 160.5,
        shiftsThisMonth: 12
      }),

      userShifts: async (_parent, { userId }: { userId: string }) => {
        return prisma.shift.findMany({
          where: { userId },
          include: { user: true, location: true },
          orderBy: { clockIn: 'desc' }
        })
      },

      allShifts: async () => {
        return prisma.shift.findMany({
          include: { user: true, location: true },
          orderBy: { clockIn: 'desc' }
        })
      },

      locations: async () => {
        return prisma.location.findMany({
          where: { isActive: true },
          orderBy: { name: 'asc' }
        })
      },

      users: async () => {
        // Mock users data for demo
        return [
          {
            id: '1',
            email: 'dr.johnson@lief.care',
            name: 'Dr. Sarah Johnson',
            role: 'MANAGER',
            createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
            updatedAt: new Date().toISOString(),
            isActive: true,
            lastLogin: new Date().toISOString(),
            totalHoursWorked: 180.5,
            shiftsThisMonth: 15,
            shifts: []
          },
          {
            id: '2',
            email: 'nurse.chen@lief.care',
            name: 'Nurse Mike Chen',
            role: 'CARE_WORKER',
            createdAt: new Date(Date.now() - 86400000 * 20).toISOString(),
            updatedAt: new Date().toISOString(),
            isActive: true,
            lastLogin: new Date(Date.now() - 3600000).toISOString(),
            totalHoursWorked: 156.0,
            shiftsThisMonth: 12,
            shifts: []
          }
        ]
      },

      analyticsData: async (_parent, { startDate, endDate, locationId }) => {
        // Mock analytics data
        const mockData = []
        const start = new Date(startDate)
        const end = new Date(endDate)
        
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          mockData.push({
            date: d.toISOString(),
            hours: Math.random() * 8 + 4,
            staff: Math.floor(Math.random() * 10) + 5,
            location: 'Main Hospital',
            userId: 'user-' + Math.floor(Math.random() * 5)
          })
        }
        
        return mockData
      },

      exportData: async (_parent, { startDate, endDate, locationId, role }) => {
        // Mock export data
        return {
          shifts: [
            {
              id: '1',
              user: {
                id: '1',
                name: 'Dr. Sarah Johnson',
                email: 'dr.johnson@lief.care',
                role: 'MANAGER',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                isActive: true,
                lastLogin: new Date().toISOString(),
                totalHoursWorked: 180.5,
                shiftsThisMonth: 15,
                shifts: []
              },
              location: {
                id: '1',
                name: 'Main Hospital',
                address: '123 Health St',
                latitude: 40.7128,
                longitude: -74.0060,
                radius: 100,
                isActive: true,
                totalShifts: 50,
                totalHours: 400.0
              },
              clockIn: new Date(Date.now() - 8 * 3600000).toISOString(),
              clockOut: new Date().toISOString(),
              duration: 480,
              notes: 'Regular shift',
              status: 'COMPLETED'
            }
          ],
          users: [
            {
              id: '1',
              name: 'Dr. Sarah Johnson',
              email: 'dr.johnson@lief.care',
              role: 'MANAGER',
              totalHours: 180.5,
              shiftsCount: 15
            }
          ],
          locations: [
            {
              id: '1',
              name: 'Main Hospital',
              address: '123 Health St',
              totalShifts: 50,
              totalHours: 400.0
            }
          ]
        }
      }
    },

    Mutation: {
      createShift: async (_parent, { input }: { input: CreateShiftInput }) => {
        // Create a mock user if none exists
        let user = await prisma.user.findFirst()
        if (!user) {
          user = await prisma.user.create({
            data: {
              email: 'demo@example.com',
              name: 'Demo User',
              role: 'CARE_WORKER'
            }
          })
        }

        // Check for active shift
        const activeShift = await prisma.shift.findFirst({
          where: { userId: user.id, status: 'ACTIVE' }
        })
        if (activeShift) throw new Error('You already have an active shift')

        return prisma.shift.create({
          data: {
            userId: user.id,
            locationId: input.locationId,
            notes: input.notes,
            clockInLat: input.clockInLat,
            clockInLng: input.clockInLng,
            status: 'ACTIVE'
          },
          include: { user: true, location: true }
        })
      },

      endShift: async (_parent, { shiftId, input }: { shiftId: string; input: EndShiftInput }) => {
        const shift = await prisma.shift.findUnique({
          where: { id: shiftId },
          include: { user: true }
        })
        if (!shift) throw new Error('Shift not found')

        const clockOut = new Date()
        const duration = Math.floor(
          (clockOut.getTime() - new Date(shift.clockIn).getTime()) / (1000 * 60)
        )

        return prisma.shift.update({
          where: { id: shiftId },
          data: {
            clockOut,
            status: 'COMPLETED',
            notes: input.notes,
            clockOutLat: input.clockOutLat,
            clockOutLng: input.clockOutLng,
            duration
          },
          include: { user: true, location: true }
        })
      },

      createLocation: async (_parent, { input }: { input: CreateLocationInput }) => {
        return prisma.location.create({ data: input })
      },

      createUser: async (_parent, { input }) => {
        // Mock user creation
        return {
          id: 'new-user-' + Date.now(),
          email: input.email,
          name: input.name,
          role: input.role,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isActive: true,
          lastLogin: null,
          totalHoursWorked: 0,
          shiftsThisMonth: 0,
          shifts: []
        }
      },

      updateUserRole: async (_parent, { userId, role }) => {
        // Mock role update
        return {
          id: userId,
          email: 'user@example.com',
          name: 'User Name',
          role: role,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isActive: true,
          lastLogin: new Date().toISOString(),
          totalHoursWorked: 0,
          shiftsThisMonth: 0,
          shifts: []
        }
      },

      deleteUser: async (_parent, { userId }) => {
        // Mock user deletion
        console.log('Deleting user:', userId)
        return true
      }
    }
  }
})

// Create Yoga server
const yoga = createYoga({
  schema,
  graphqlEndpoint: '/api/graphql',
  fetchAPI: { Response }
})

// ✅ Next.js App Router expects (request: Request) => Response
export async function GET(request: Request) {
  return yoga.handleRequest(request, {})
}

export async function POST(request: Request) {
  return yoga.handleRequest(request, {})
}

