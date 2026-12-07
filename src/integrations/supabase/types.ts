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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      carts: {
        Row: {
          created_at: string
          customer_name: string | null
          email: string | null
          id: string
          items: NonNullable<Json>
          phone: string | null
          session_id: string
          status: string
          total_cents: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name?: string | null
          email?: string | null
          id?: string
          items?: NonNullable<Json>
          phone?: string | null
          session_id: string
          status?: string
          total_cents?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_name?: string | null
          email?: string | null
          id?: string
          items?: NonNullable<Json>
          phone?: string | null
          session_id?: string
          status?: string
          total_cents?: number
          updated_at?: string
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          address: string
          cep: string
          city: string
          created_at: string
          customer_name: string
          email: string
          id: string
          items: NonNullable<Json>
          number: number
          payment_method: string
          phone: string
          session_id: string | null
          shipping_cents: number
          shipping_cost_cents: number
          shipping_delivery_days: number | null
          shipping_service_id: number | null
          shipping_service_name: string | null
          state: string
          status: string
          total_cents: number
        }
        ComputedFields: never
        Insert: {
          address?: string
          cep?: string
          city?: string
          created_at?: string
          customer_name: string
          email: string
          id?: string
          items?: NonNullable<Json>
          number?: number
          payment_method?: string
          phone: string
          session_id?: string | null
          shipping_cents?: number
          shipping_cost_cents?: number
          shipping_delivery_days?: number | null
          shipping_service_id?: number | null
          shipping_service_name?: string | null
          state?: string
          status?: string
          total_cents?: number
        }
        Update: {
          address?: string
          cep?: string
          city?: string
          created_at?: string
          customer_name?: string
          email?: string
          id?: string
          items?: NonNullable<Json>
          number?: number
          payment_method?: string
          phone?: string
          session_id?: string | null
          shipping_cents?: number
          shipping_cost_cents?: number
          shipping_delivery_days?: number | null
          shipping_service_id?: number | null
          shipping_service_name?: string | null
          state?: string
          status?: string
          total_cents?: number
        }
        Relationships: []
      }
      products: {
        Row: {
          active: boolean
          category: string
          category_group: string
          compare_cents: number | null
          created_at: string
          description: string
          id: string
          image_url: string
          model: string
          name: string
          price_cents: number
          shipping_height_cm: number | null
          shipping_length_cm: number | null
          shipping_weight_kg: number | null
          shipping_width_cm: number | null
          sizes: string[]
          slug: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category?: string
          category_group?: string
          compare_cents?: number | null
          created_at?: string
          description?: string
          id?: string
          image_url?: string
          model?: string
          name: string
          price_cents?: number
          shipping_height_cm?: number | null
          shipping_length_cm?: number | null
          shipping_weight_kg?: number | null
          shipping_width_cm?: number | null
          sizes?: string[]
          slug: string
          sort?: number
        }
        Update: {
          active?: boolean
          category?: string
          category_group?: string
          compare_cents?: number | null
          created_at?: string
          description?: string
          id?: string
          image_url?: string
          model?: string
          name?: string
          price_cents?: number
          shipping_height_cm?: number | null
          shipping_length_cm?: number | null
          shipping_weight_kg?: number | null
          shipping_width_cm?: number | null
          sizes?: string[]
          slug?: string
          sort?: number
        }
        Relationships: []
      }
      settings: {
        Row: {
          announcement: string
          bump_enabled: boolean
          bump_product_id: string | null
          bump_text: string
          bump_title: string
          google_tag_id: string
          id: number
          meta_pixel_id: string
          shipping_contact_email: string | null
          shipping_enabled: boolean
          shipping_height_cm: number | null
          shipping_length_cm: number | null
          shipping_origin_cep: string | null
          shipping_weight_kg: number | null
          shipping_width_cm: number | null
          store_name: string
          theme_accent: string
          theme_primary: string
          tiktok_pixel_id: string
          updated_at: string
          whatsapp: string
          whatsapp_secondary: string
        }
        ComputedFields: never
        Insert: {
          announcement?: string
          bump_enabled?: boolean
          bump_product_id?: string | null
          bump_text?: string
          bump_title?: string
          google_tag_id?: string
          id?: number
          meta_pixel_id?: string
          shipping_contact_email?: string | null
          shipping_enabled?: boolean
          shipping_height_cm?: number | null
          shipping_length_cm?: number | null
          shipping_origin_cep?: string | null
          shipping_weight_kg?: number | null
          shipping_width_cm?: number | null
          store_name?: string
          theme_accent?: string
          theme_primary?: string
          tiktok_pixel_id?: string
          updated_at?: string
          whatsapp?: string
          whatsapp_secondary?: string
        }
        Update: {
          announcement?: string
          bump_enabled?: boolean
          bump_product_id?: string | null
          bump_text?: string
          bump_title?: string
          google_tag_id?: string
          id?: number
          meta_pixel_id?: string
          shipping_contact_email?: string | null
          shipping_enabled?: boolean
          shipping_height_cm?: number | null
          shipping_length_cm?: number | null
          shipping_origin_cep?: string | null
          shipping_weight_kg?: number | null
          shipping_width_cm?: number | null
          store_name?: string
          theme_accent?: string
          theme_primary?: string
          tiktok_pixel_id?: string
          updated_at?: string
          whatsapp?: string
          whatsapp_secondary?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
