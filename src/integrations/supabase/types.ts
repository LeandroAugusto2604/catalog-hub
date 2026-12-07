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
      app_secrets: {
        Row: {
          created_at: string
          key: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          value: string
        }
        Update: {
          created_at?: string
          key?: string
          value?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string | null
          product_name: string
          quantity: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          order_id: string
          product_id?: string | null
          product_name: string
          quantity: number
          unit_price: number
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          bairro: string
          cep: string
          cidade: string
          complemento: string | null
          created_at: string
          customer_document: string | null
          customer_name: string
          email: string
          id: string
          mp_payment_id: string | null
          mp_preference_id: string | null
          notes: string | null
          numero: string
          order_number: number
          payment_method: string | null
          rua: string
          shipping_days: number | null
          shipping_price: number
          shipping_service: string | null
          shipping_service_id: string | null
          shipping_status: string
          status: string
          superfrete_id: string | null
          total: number
          uf: string
          updated_at: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          bairro: string
          cep: string
          cidade: string
          complemento?: string | null
          created_at?: string
          customer_document?: string | null
          customer_name: string
          email: string
          id?: string
          mp_payment_id?: string | null
          mp_preference_id?: string | null
          notes?: string | null
          numero: string
          order_number?: number
          payment_method?: string | null
          rua: string
          shipping_days?: number | null
          shipping_price?: number
          shipping_service?: string | null
          shipping_service_id?: string | null
          shipping_status?: string
          status?: string
          superfrete_id?: string | null
          total?: number
          uf: string
          updated_at?: string
          whatsapp: string
        }
        Update: {
          bairro?: string
          cep?: string
          cidade?: string
          complemento?: string | null
          created_at?: string
          customer_document?: string | null
          customer_name?: string
          email?: string
          id?: string
          mp_payment_id?: string | null
          mp_preference_id?: string | null
          notes?: string | null
          numero?: string
          order_number?: number
          payment_method?: string | null
          rua?: string
          shipping_days?: number | null
          shipping_price?: number
          shipping_service?: string | null
          shipping_service_id?: string | null
          shipping_status?: string
          status?: string
          superfrete_id?: string | null
          total?: number
          uf?: string
          updated_at?: string
          whatsapp?: string
        }
        Relationships: []
      }
      product_reviews: {
        Row: {
          author_name: string
          comment: string
          created_at: string
          id: string
          order_id: string | null
          product_id: string
          rating: number
          verified_purchase: boolean
        }
        ComputedFields: never
        Insert: {
          author_name: string
          comment: string
          created_at?: string
          id?: string
          order_id?: string | null
          product_id: string
          rating: number
          verified_purchase?: boolean
        }
        Update: {
          author_name?: string
          comment?: string
          created_at?: string
          id?: string
          order_id?: string | null
          product_id?: string
          rating?: number
          verified_purchase?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "product_reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          active: boolean
          category_id: string | null
          created_at: string
          description: string | null
          height_cm: number
          id: string
          image_url: string | null
          image_urls: string[]
          length_cm: number
          name: string
          price: number
          price_tiers: NonNullable<Json>
          sort_order: number
          updated_at: string
          video_url: string | null
          video_urls: string[]
          weight_kg: number
          width_cm: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category_id?: string | null
          created_at?: string
          description?: string | null
          height_cm?: number
          id?: string
          image_url?: string | null
          image_urls?: string[]
          length_cm?: number
          name: string
          price?: number
          price_tiers?: NonNullable<Json>
          sort_order?: number
          updated_at?: string
          video_url?: string | null
          video_urls?: string[]
          weight_kg?: number
          width_cm?: number
        }
        Update: {
          active?: boolean
          category_id?: string | null
          created_at?: string
          description?: string | null
          height_cm?: number
          id?: string
          image_url?: string | null
          image_urls?: string[]
          length_cm?: number
          name?: string
          price?: number
          price_tiers?: NonNullable<Json>
          sort_order?: number
          updated_at?: string
          video_url?: string | null
          video_urls?: string[]
          weight_kg?: number
          width_cm?: number
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
        }
        Relationships: []
      }
      quote_items: {
        Row: {
          id: string
          product_id: string | null
          product_name: string
          quantity: number
          quote_id: string
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          product_id?: string | null
          product_name: string
          quantity: number
          quote_id: string
          unit_price: number
        }
        Update: {
          id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          quote_id?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "quote_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_items_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          created_at: string
          customer_name: string
          email: string
          id: string
          notes: string | null
          status: string
          total: number
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name: string
          email: string
          id?: string
          notes?: string | null
          status?: string
          total?: number
          whatsapp: string
        }
        Update: {
          created_at?: string
          customer_name?: string
          email?: string
          id?: string
          notes?: string | null
          status?: string
          total?: number
          whatsapp?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      claim_superfrete: {
        Args: { _order_id: string; _token: string }
        Returns: boolean
      }
      confirm_order_payment: {
        Args: {
          _mp_payment_id: string
          _order_id: string
          _payment_method: string
          _status: string
          _token: string
        }
        Returns: boolean
      }
      get_order_for_shipping: {
        Args: { _order_id: string; _token: string }
        Returns: Json
      }
      get_order_status: {
        Args: { _order_id: string }
        Returns: {
          created_at: string
          customer_name: string
          id: string
          order_number: number
          status: string
          total: number
        }[]
      }
      get_product_stats: {
        Args: { _product_id?: string }
        Returns: {
          average_rating: number
          product_id: string
          review_count: number
          sold_count: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      lookup_order: {
        Args: { _name: string; _number: number }
        Returns: {
          created_at: string
          order_number: number
          shipping_days: number
          shipping_service: string
          shipping_status: string
          status: string
          total: number
          updated_at: string
        }[]
      }
      release_superfrete: {
        Args: { _order_id: string; _token: string }
        Returns: boolean
      }
      set_superfrete_id: {
        Args: { _order_id: string; _sf_id: string; _token: string }
        Returns: boolean
      }
      submit_product_review: {
        Args: {
          _author_name: string
          _comment: string
          _order_number?: number
          _product_id: string
          _rating: number
        }
        Returns: {
          author_name: string
          comment: string
          created_at: string
          id: string
          product_id: string
          rating: number
          verified_purchase: boolean
        }[]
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
