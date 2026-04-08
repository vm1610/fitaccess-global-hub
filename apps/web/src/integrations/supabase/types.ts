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
          rating: number
          rating_count: number
          images: string[]
          amenities: string[]
          is_active: boolean
          partner_since: string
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
          rating?: number
          rating_count?: number
          images?: string[]
          amenities?: string[]
          is_active?: boolean
          partner_since?: string
          created_at?: string
        }
        Update: {
          name?: string
          description?: string | null
          category?: string
          address?: string | null
          city?: string
          credits_required?: number
          rating?: number
          is_active?: boolean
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
          spots_booked: number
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
          spots_booked?: number
          credits_required?: number
          difficulty?: string | null
          created_at?: string
        }
        Update: {
          name?: string
          instructor?: string | null
          starts_at?: string
          spots_booked?: number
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
          booked_at: string
        }
        Insert: {
          id?: string
          user_id: string
          venue_id: string
          session_id?: string | null
          status?: string
          credits_used: number
          checked_in_at?: string | null
          booked_at?: string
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
    CompositeTypes: Record<string, never>
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Plan = Database['public']['Tables']['plans']['Row']
export type Subscription = Database['public']['Tables']['subscriptions']['Row']
export type Venue = Database['public']['Tables']['venues']['Row']
export type Session = Database['public']['Tables']['sessions']['Row']
export type Booking = Database['public']['Tables']['bookings']['Row']
export type AccessToken = Database['public']['Tables']['access_tokens']['Row']

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] &
      DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
