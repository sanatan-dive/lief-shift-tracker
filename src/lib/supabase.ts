import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://your-project-url.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          role: 'manager' | 'care_worker'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          role: 'manager' | 'care_worker'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          role?: 'manager' | 'care_worker'
          created_at?: string
          updated_at?: string
        }
      }
      locations: {
        Row: {
          id: string
          name: string
          latitude: number
          longitude: number
          radius_km: number
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          latitude: number
          longitude: number
          radius_km: number
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          latitude?: number
          longitude?: number
          radius_km?: number
          created_by?: string
          created_at?: string
          updated_at?: string
        }
      }
      shifts: {
        Row: {
          id: string
          user_id: string
          location_id: string
          clock_in_time: string
          clock_out_time: string | null
          clock_in_latitude: number
          clock_in_longitude: number
          clock_out_latitude: number | null
          clock_out_longitude: number | null
          status: 'active' | 'completed'
          break_time_minutes: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          location_id: string
          clock_in_time: string
          clock_out_time?: string | null
          clock_in_latitude: number
          clock_in_longitude: number
          clock_out_latitude?: number | null
          clock_out_longitude?: number | null
          status?: 'active' | 'completed'
          break_time_minutes?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          location_id?: string
          clock_in_time?: string
          clock_out_time?: string | null
          clock_in_latitude?: number
          clock_in_longitude?: number
          clock_out_latitude?: number | null
          clock_out_longitude?: number | null
          status?: 'active' | 'completed'
          break_time_minutes?: number
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
