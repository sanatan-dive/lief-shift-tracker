# Lief Shift Tracker - Healthcare Workforce Management

A healthcare workforce management application built with Next.js, TypeScript, GraphQL, and Ant Design, designed for Lief's healthcare worker shift tracking requirements.

## Features

✅ **Authentication**: Auth0 integration with Google/email login
✅ **Role-based access**: Different dashboards for managers and care workers
✅ **Shift tracking**: Clock in/out with GPS location verification and geofencing
✅ **Real-time analytics**: Chart.js visualizations for workforce data
✅ **Staff management**: Staff tables with shift status and history
✅ **Location management**: Manager-controlled geofencing perimeter setup
✅ **Responsive design**: Ant Design components with mobile-first approach
✅ **PWA-ready**: Service worker and offline capabilities architecture
✅ **GraphQL API**: Full-featured API with Prisma ORM

## Technology Stack

- **Frontend**: Next.js 15.4, React 19, TypeScript
- **UI/UX**: Ant Design 5.21, Grommet (secondary)
- **Backend**: GraphQL Yoga, Prisma ORM with SQLite (dev)
- **Authentication**: Auth0 (`@auth0/nextjs-auth0`)
- **State Management**: React Context API
- **Charts**: Chart.js with React-Chartjs-2
- **Data Visualization**: D3.js (available)
- **Location Services**: Browser Geolocation API with geofencing

## Quick Start

### 1. Install Dependencies

```bash
cd shift
npm install
```

### 2. Environment Setup

Create `.env.local` based on `.env.local.example`:

```env
# Auth0 Configuration
AUTH0_SECRET=your-auth0-secret
AUTH0_BASE_URL=http://localhost:3000
AUTH0_ISSUER_BASE_URL=https://your-domain.auth0.com
AUTH0_CLIENT_ID=your-auth0-client-id
AUTH0_CLIENT_SECRET=your-auth0-client-secret

# Database
DATABASE_URL="file:./dev.db"
```

### 3. Database Setup

```bash
# Push schema to database
npx prisma db push

# Seed with sample locations
npx prisma db seed
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Database Schema

The application uses Prisma with the following models:

- **User**: User profiles with role-based access (manager/care_worker)
- **Location**: Healthcare facility locations with geofencing
- **Shift**: Shift records with clock in/out times and location data

### Key Schema Features
- Role-based user types (MANAGER, CARE_WORKER)
- Location-based shift tracking with GPS coordinates
- Shift status management (ACTIVE, COMPLETED, CANCELLED)
- Geofencing with configurable radius per location

## Core Features

### Care Worker Features
- **Clock In/Out**: Location-verified time tracking with GPS coordinates
- **Shift Notes**: Add contextual notes to clock in/out events
- **Location Validation**: Automatic geofencing to ensure workers are at correct locations
- **Personal Analytics**: View own shift history and performance metrics

### Manager Features
- **Dashboard Analytics**: Real-time charts showing workforce activity
- **Staff Management**: View all active shifts and team status
- **Location Management**: Create and configure geofenced work locations
- **Shift Oversight**: Monitor and manage team shift patterns

## GraphQL API

The application includes a fully functional GraphQL API with the following capabilities:

### Queries
```graphql
query {
  currentUser { id email name role }
  userShifts(userId: "user-id") { id status clockIn clockOut location { name } }
  allShifts { id user { name } location { name } status clockIn clockOut }
  locations { id name address latitude longitude radius isActive }
}
```

### Mutations
```graphql
mutation CreateShift($input: CreateShiftInput!) {
  createShift(input: $input) { id status clockIn location { name } }
}

mutation EndShift($shiftId: String!, $input: EndShiftInput!) {
  endShift(shiftId: $shiftId, input: $input) { id clockOut duration }
}

mutation CreateLocation($input: CreateLocationInput!) {
  createLocation(input: $input) { id name address }
}
```

## Architecture

### Frontend Architecture
- **Next.js App Router**: Modern file-based routing
- **React Context**: Global state management for authentication
- **Apollo Client**: GraphQL client with caching
- **Ant Design**: Complete UI component library
- **TypeScript**: Full type safety throughout

### Backend Architecture
- **GraphQL Yoga**: Lightweight GraphQL server
- **Prisma ORM**: Type-safe database operations
- **SQLite**: Local development database (production-ready with PostgreSQL)
- **Auth0**: Complete authentication and authorization

## Authentication Flow

1. **Login**: Users authenticate via Auth0 (Google/email)
2. **Role Assignment**: Users assigned MANAGER or CARE_WORKER roles
3. **Dashboard Routing**: Different interfaces based on user role
4. **Protected Routes**: All dashboard features require authentication

## Geofencing Implementation

- Configurable radius per location (default: 100m)
- GPS coordinate validation on clock in/out
- Real-time location tracking during active shifts
- Location-based shift validation

## Development Commands

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint

# Database
npx prisma db push   # Apply schema changes
npx prisma db seed   # Seed sample data
npx prisma studio    # Open Prisma Studio
```

## Project Status

### ✅ Completed Features
- Next.js 15 + React 19 setup with TypeScript
- Auth0 authentication integration
- GraphQL API with Prisma ORM
- Ant Design UI implementation
- Dashboard with role-based access
- Clock in/out with geolocation
- Location management for managers
- Staff tracking and analytics
- Chart.js data visualization
- Mobile-responsive design
- Database seeding
- Production build optimization

### 🔄 Ready for Enhancement
- Auth0 user role assignment automation
- Advanced PWA features (service workers, offline mode)
- Real-time notifications
- Advanced analytics dashboards
- Export/reporting features
- Mobile app deployment

## Deployment

### Environment Variables for Production
```env
# Auth0 (Required)
AUTH0_SECRET=your-auth0-secret-key
AUTH0_BASE_URL=https://your-domain.com
AUTH0_ISSUER_BASE_URL=https://your-auth0-domain.auth0.com
AUTH0_CLIENT_ID=your-auth0-client-id
AUTH0_CLIENT_SECRET=your-auth0-client-secret

# Database (Production)
DATABASE_URL=postgresql://user:password@host:port/database
```

### Production Deployment Steps
1. Set up Auth0 application with production URLs
2. Configure PostgreSQL database
3. Update environment variables
4. Run `npm run build`
5. Deploy to Vercel/Netlify/your preferred platform

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a Pull Request

## License

This project is built for Lief Healthcare Solutions. All rights reserved.

---

**Lief Shift Tracker** - Built with ❤️ for healthcare workforce management
- Use the Clock In/Out tab to track your shifts
- Location services must be enabled for shift tracking

### For Managers:
- Sign up with role "Manager"
- Access overview, staff list, and analytics tabs
- Monitor team activity and shift statistics

## Project Structure

```
src/
├── app/                 # Next.js app directory
├── components/          # React components
│   ├── auth/           # Authentication components
│   ├── dashboard/      # Dashboard components
│   ├── layout/         # Layout components
│   └── ui/             # Reusable UI components
├── contexts/           # React contexts
├── lib/                # Utility libraries
└── hooks/              # Custom React hooks
```

## Environment Variables

- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anonymous key

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is for educational and demonstration purposes.
