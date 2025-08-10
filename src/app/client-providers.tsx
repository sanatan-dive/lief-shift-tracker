'use client'

import { ApolloClient, InMemoryCache, ApolloProvider, createHttpLink } from '@apollo/client'
import { setContext } from '@apollo/client/link/context'
import { AppAuthProvider } from '@/contexts/AuthContext'
import { RealTimeProvider } from '@/contexts/RealTimeContext'
import { LocationProvider } from '@/contexts/LocationContext'

// Create HTTP link
const httpLink = createHttpLink({
  uri: '/api/graphql',
})

// Create auth link to add authorization header
const authLink = setContext(async (_, { headers }) => {
  let token = null
  
  // Try to get access token from Auth0
  try {
    if (typeof window !== 'undefined') {
      // Client-side: get token from local storage or Auth0 SDK
      token = localStorage.getItem('accessToken')
    }
  } catch (error) {
    console.error('Error getting access token:', error)
  }

  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    }
  }
})

// Create Apollo Client
const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
  connectToDevTools: process.env.NODE_ENV === 'development',
})

// Mock locations for LocationProvider
const mockLocations = [
  {
    id: '1',
    name: 'Main Hospital',
    latitude: 40.7128,
    longitude: -74.0060,
    radius: 100
  },
  {
    id: '2',
    name: 'Emergency Department',
    latitude: 40.7130,
    longitude: -74.0058,
    radius: 50
  }
]

export default function ClientProviders({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ApolloProvider client={client}>
      <AppAuthProvider>
        <RealTimeProvider>
          <LocationProvider locations={mockLocations}>
            {children}
          </LocationProvider>
        </RealTimeProvider>
      </AppAuthProvider>
    </ApolloProvider>
  )
}
