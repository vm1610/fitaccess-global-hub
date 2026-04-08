export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          avatar_url: string | null
          stripe_customer_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          avatar_url?: string | null
          stripe_customer_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          full_name?: string | null
          avatar_url?: string | null
          stripe_customer_id?: string | null
          updated_at?: string
        }
      }
      plans: {
        Row: {
          id: string
          name: string
          slug: string
          price_monthly: number
          credits_per_month: number | null
          stripe_price_id: string | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          price_monthly: number
          credits_per_month?: number | null
          stripe_price_id?: string | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          name?: string
          slug?: string
          price_monthly?: number
          credits_per_month?: number | null
          stripe_price_id?: string | null
          is_active?: boolean
        }
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          plan_id: string
          status: string
          credits_remaining: number
          current_period_start: string | null
          current_period_end: string | null
          stripe_subscription_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          plan_id: string
          status?: string
          credits_remaining?: number
          current_period_start?: string | null
          current_period_end?: string | null
          stripe_subscription_id?: string | null
          created_at?: string
        }
        Update: {
          status?: string
          credits_remaining?: number
          current_period_end?: string | null
          stripe_subscription_id?: string | null
        }
      }
      venues: {
        Row: {
          id: string
          name: string
          description: string | null
          category: string
          address: string | null
          city: string
          country: string
          lat: number | null
          lng: number | null
          phone: string | null
          website: string | null
          credits_required: number
          rating: number | null
          rating_count: number | null
          images: string[] | null
          amenities: string[] | null
          is_active: boolean
          partner_since: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          category: string
          address?: string | null
          city: string
          country?: string
          lat?: number | null
          lng?: number | null
          phone?: string | null
          website?: string | null
          credits_required?: number
          rating?: number | null
          rating_count?: number | null
          images?: string[] | null
          amenities?: string[] | null
          is_active?: boolean
          partner_since?: string | null
          created_at?: string
        }
        Update: {
          name?: string
          description?: string | null
          category?: string
          address?: string | null
          city?: string
          country?: string
          lat?: number | null
          lng?: number | null
          phone?: string | null
          website?: string | null
          credits_required?: number
          rating?: number | null
          rating_count?: number | null
          images?: string[] | null
          amenities?: string[] | null
          is_active?: boolean
          partner_since?: string | null
        }
      }
      sessions: {
        Row: {
          id: string
          venue_id: string
          name: string
          instructor: string | null
          starts_at: string
          duration_minutes: number
          capacity: number
          spots_booked: number | null
          credits_required: number
          difficulty: string | null
          created_at: string
        }
        Insert: {
          id?: string
          venue_id: string
          name: string
          instructor?: string | null
          starts_at: string
          duration_minutes?: number
          capacity?: number
          spots_booked?: number | null
          credits_required?: number
          difficulty?: string | null
          created_at?: string
        }
        Update: {
          name?: string
          instructor?: string | null
          starts_at?: string
          spots_booked?: number | null
          credits_required?: number
        }
      }
      bookings: {
        Row: {
          id: string
          user_id: string
          venue_id: string
          session_id: string | null
          status: string
          credits_used: number
          checked_in_at: string | null
          booked_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          venue_id: string
          session_id?: string | null
          status?: string
          credits_used: number
          checked_in_at?: string | null
          booked_at?: string | null
        }
        Update: {
          status?: string
          checked_in_at?: string | null
        }
      }
      access_tokens: {
        Row: {
          id: string
          user_id: string
          token: string
          expires_at: string
          used_at: string | null
          booking_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          token: string
          expires_at: string
          used_at?: string | null
          booking_id?: string | null
          created_at?: string
        }
        Update: {
          used_at?: string | null
        }
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Plan = Database['public']['Tables']['plans']['Row']
export type Subscription = Database['public']['Tables']['subscriptions']['Row']
export type Venue = Database['public']['Tables']['venues']['Row']
export type Session = Database['public']['Tables']['sessions']['Row']
export type Booking = Database['public']['Tables']['bookings']['Row']
export type AccessToken = Database['public']['Tables']['access_tokens']['Row']
