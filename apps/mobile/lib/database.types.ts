export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      access_tokens: {
        Row: {
          booking_id: string | null
          created_at: string | null
          expires_at: string
          id: string
          token: string
          used_at: string | null
          user_id: string
        }
        Insert: {
          booking_id?: string | null
          created_at?: string | null
          expires_at: string
          id?: string
          token: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          booking_id?: string | null
          created_at?: string | null
          expires_at?: string
          id?: string
          token?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "access_tokens_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          booked_at: string | null
          checked_in_at: string | null
          credits_used: number
          id: string
          session_id: string | null
          status: string
          user_id: string
          venue_id: string
        }
        Insert: {
          booked_at?: string | null
          checked_in_at?: string | null
          credits_used: number
          id?: string
          session_id?: string | null
          status?: string
          user_id: string
          venue_id: string
        }
        Update: {
          booked_at?: string | null
          checked_in_at?: string | null
          credits_used?: number
          id?: string
          session_id?: string | null
          status?: string
          user_id?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          created_at: string | null
          credits_per_month: number | null
          id: string
          is_active: boolean | null
          name: string
          price_monthly: number
          slug: string
          stripe_price_id: string | null
        }
        Insert: {
          created_at?: string | null
          credits_per_month?: number | null
          id?: string
          is_active?: boolean | null
          name: string
          price_monthly: number
          slug: string
          stripe_price_id?: string | null
        }
        Update: {
          created_at?: string | null
          credits_per_month?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
          price_monthly?: number
          slug?: string
          stripe_price_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          full_name: string | null
          id: string
          stripe_customer_id: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id: string
          stripe_customer_id?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string
          stripe_customer_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      sessions: {
        Row: {
          capacity: number
          created_at: string | null
          credits_required: number
          difficulty: string | null
          duration_minutes: number
          id: string
          instructor: string | null
          name: string
          spots_booked: number | null
          starts_at: string
          venue_id: string
        }
        Insert: {
          capacity?: number
          created_at?: string | null
          credits_required?: number
          difficulty?: string | null
          duration_minutes?: number
          id?: string
          instructor?: string | null
          name: string
          spots_booked?: number | null
          starts_at: string
          venue_id: string
        }
        Update: {
          capacity?: number
          created_at?: string | null
          credits_required?: number
          difficulty?: string | null
          duration_minutes?: number
          id?: string
          instructor?: string | null
          name?: string
          spots_booked?: number | null
          starts_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sessions_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          created_at: string | null
          credits_remaining: number
          current_period_end: string | null
          current_period_start: string | null
          id: string
          plan_id: string
          status: string
          stripe_subscription_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          credits_remaining?: number
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          plan_id: string
          status?: string
          stripe_subscription_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          credits_remaining?: number
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          plan_id?: string
          status?: string
          stripe_subscription_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_partners: {
        Row: { created_at: string | null; user_id: string; venue_id: string }
        Insert: { created_at?: string | null; user_id: string; venue_id: string }
        Update: { created_at?: string | null; user_id?: string; venue_id?: string }
        Relationships: []
      }
      venue_sessions: {
        Row: {
          class_name: string
          created_at: string | null
          day_of_week: number
          duration_minutes: number
          id: string
          instructor: string | null
          is_active: boolean
          max_spots: number
          start_time: string
          venue_id: string
        }
        Insert: {
          class_name: string
          created_at?: string | null
          day_of_week: number
          duration_minutes?: number
          id?: string
          instructor?: string | null
          is_active?: boolean
          max_spots?: number
          start_time: string
          venue_id: string
        }
        Update: {
          class_name?: string
          created_at?: string | null
          day_of_week?: number
          duration_minutes?: number
          id?: string
          instructor?: string | null
          is_active?: boolean
          max_spots?: number
          start_time?: string
          venue_id?: string
        }
        Relationships: []
      }
      venues: {
        Row: {
          address: string | null
          amenities: string[] | null
          category: string
          city: string
          country: string
          created_at: string | null
          credits_required: number
          description: string | null
          id: string
          images: string[] | null
          is_active: boolean | null
          lat: number | null
          lng: number | null
          name: string
          partner_since: string | null
          phone: string | null
          rating: number | null
          rating_count: number | null
          website: string | null
        }
        Insert: {
          address?: string | null
          amenities?: string[] | null
          category: string
          city: string
          country?: string
          created_at?: string | null
          credits_required?: number
          description?: string | null
          id?: string
          images?: string[] | null
          is_active?: boolean | null
          lat?: number | null
          lng?: number | null
          name: string
          partner_since?: string | null
          phone?: string | null
          rating?: number | null
          rating_count?: number | null
          website?: string | null
        }
        Update: {
          address?: string | null
          amenities?: string[] | null
          category?: string
          city?: string
          country?: string
          created_at?: string | null
          credits_required?: number
          description?: string | null
          id?: string
          images?: string[] | null
          is_active?: boolean | null
          lat?: number | null
          lng?: number | null
          name?: string
          partner_since?: string | null
          phone?: string | null
          rating?: number | null
          rating_count?: number | null
          website?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      book_venue: {
        Args: { p_venue_id: string }
        Returns: string
      }
      cancel_booking: {
        Args: { p_booking_id: string }
        Returns: undefined
      }
      issue_access_token: {
        Args: Record<PropertyKey, never>
        Returns: { token: string; expires_at: string }[]
      }
      check_in: {
        Args: { p_token: string; p_venue_id: string }
        Returns: {
          booking_id: string
          user_name: string
          plan_name: string
          credits_remaining: number | null
          was_prebooked: boolean
        }[]
      }
      is_venue_partner: {
        Args: { p_venue_id: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

// ─── Convenience row types ───────────────────────────────────────────────────
export type Profile      = Database["public"]["Tables"]["profiles"]["Row"];
export type Plan         = Database["public"]["Tables"]["plans"]["Row"];
export type Subscription = Database["public"]["Tables"]["subscriptions"]["Row"];
export type Venue        = Database["public"]["Tables"]["venues"]["Row"];
export type Session      = Database["public"]["Tables"]["sessions"]["Row"];
export type Booking      = Database["public"]["Tables"]["bookings"]["Row"];
export type AccessToken  = Database["public"]["Tables"]["access_tokens"]["Row"];
