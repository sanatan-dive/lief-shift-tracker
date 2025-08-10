// This is a simple mock setup for development
// In production, you would have a real database setup

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create some sample locations
  const emergencyWard = await prisma.location.upsert({
    where: { id: 'emergency-ward' },
    update: {},
    create: {
      id: 'emergency-ward',
      name: 'Emergency Ward',
      address: '123 Hospital St, Healthcare City, HC 12345',
      latitude: 40.7128,
      longitude: -74.0060,
      radius: 100,
      isActive: true
    }
  })

  const icu = await prisma.location.upsert({
    where: { id: 'icu' },
    update: {},
    create: {
      id: 'icu',
      name: 'Intensive Care Unit',
      address: '123 Hospital St, Healthcare City, HC 12345',
      latitude: 40.7130,
      longitude: -74.0058,
      radius: 150,
      isActive: true
    }
  })

  const generalWard = await prisma.location.upsert({
    where: { id: 'general-ward' },
    update: {},
    create: {
      id: 'general-ward',
      name: 'General Ward',
      address: '123 Hospital St, Healthcare City, HC 12345',
      latitude: 40.7125,
      longitude: -74.0062,
      radius: 200,
      isActive: true
    }
  })

  console.log('Database seeded with sample locations:', {
    emergencyWard,
    icu,
    generalWard
  })
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
