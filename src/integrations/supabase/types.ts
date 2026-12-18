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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          created_at: string
          currency: string
          opening_balance: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          opening_balance?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          currency?: string
          opening_balance?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      catalog_templates: {
        Row: {
          collection: string
          content: NonNullable<Json>
          created_at: string
          description: string
          id: string
          kind: string
          name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          collection: string
          content?: NonNullable<Json>
          created_at?: string
          description: string
          id: string
          kind?: string
          name: string
          status?: string
        }
        Update: {
          collection?: string
          content?: NonNullable<Json>
          created_at?: string
          description?: string
          id?: string
          kind?: string
          name?: string
          status?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          consent_at: string | null
          contact: string | null
          created_at: string
          id: string
          name: string
          notes: string | null
          origin: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consent_at?: string | null
          contact?: string | null
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          origin?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          consent_at?: string | null
          contact?: string | null
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          origin?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      financial_entries: {
        Row: {
          amount: number
          category: string
          channel: string | null
          created_at: string
          description: string
          entry_date: string
          entry_type: string
          id: string
          notes: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          channel?: string | null
          created_at?: string
          description: string
          entry_date?: string
          entry_type: string
          id?: string
          notes?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          amount?: number
          category?: string
          channel?: string | null
          created_at?: string
          description?: string
          entry_date?: string
          entry_type?: string
          id?: string
          notes?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      goals: {
        Row: {
          confirmed: boolean
          created_at: string
          currency: string
          current_amount: number
          description: string
          goal_type: string
          id: string
          start_date: string
          status: string
          target_amount: number
          target_date: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          confirmed?: boolean
          created_at?: string
          currency?: string
          current_amount?: number
          description: string
          goal_type?: string
          id?: string
          start_date?: string
          status?: string
          target_amount: number
          target_date: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          confirmed?: boolean
          created_at?: string
          currency?: string
          current_amount?: number
          description?: string
          goal_type?: string
          id?: string
          start_date?: string
          status?: string
          target_amount?: number
          target_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      inventory_items: {
        Row: {
          category: string
          color: string | null
          created_at: string
          id: string
          manufacturer: string | null
          material_type: string | null
          minimum_quantity: number | null
          name: string
          notes: string | null
          quantity_purchased: number
          quantity_remaining: number
          total_cost: number | null
          unit: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          color?: string | null
          created_at?: string
          id?: string
          manufacturer?: string | null
          material_type?: string | null
          minimum_quantity?: number | null
          name: string
          notes?: string | null
          quantity_purchased?: number
          quantity_remaining?: number
          total_cost?: number | null
          unit?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          category?: string
          color?: string | null
          created_at?: string
          id?: string
          manufacturer?: string | null
          material_type?: string | null
          minimum_quantity?: number | null
          name?: string
          notes?: string | null
          quantity_purchased?: number
          quantity_remaining?: number
          total_cost?: number | null
          unit?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      inventory_movements: {
        Row: {
          created_at: string
          id: string
          item_id: string
          movement_type: string
          quantity: number
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          movement_type: string
          quantity: number
          reason: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          movement_type?: string
          quantity?: number
          reason?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_movements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          item_name: string
          order_id: string
          personalization: NonNullable<Json>
          product_id: string | null
          quantity: number
          unit_price: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_name: string
          order_id: string
          personalization?: NonNullable<Json>
          product_id?: string | null
          quantity?: number
          unit_price?: number | null
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          item_name?: string
          order_id?: string
          personalization?: NonNullable<Json>
          product_id?: string | null
          quantity?: number
          unit_price?: number | null
          user_id?: string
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
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
        ]
      }
      order_requests: {
        Row: {
          collection: string
          color_choice: string | null
          contact: string
          created_at: string
          customer_name: string
          first_name: string
          id: string
          notes: string | null
          personalization_level: string
          photo_consent: boolean
          photo_path: string | null
          product_id: string | null
          product_name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          collection: string
          color_choice?: string | null
          contact: string
          created_at?: string
          customer_name: string
          first_name: string
          id?: string
          notes?: string | null
          personalization_level: string
          photo_consent?: boolean
          photo_path?: string | null
          product_id?: string | null
          product_name: string
          status?: string
        }
        Update: {
          collection?: string
          color_choice?: string | null
          contact?: string
          created_at?: string
          customer_name?: string
          first_name?: string
          id?: string
          notes?: string | null
          personalization_level?: string
          photo_consent?: boolean
          photo_path?: string | null
          product_id?: string | null
          product_name?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_requests_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_requests_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          channel: string
          client_id: string | null
          created_at: string
          free_revision_used: boolean
          id: string
          marketplace_fee_amount: number | null
          marketplace_fee_percentage: number | null
          notes: string | null
          order_date: string
          order_number: string
          personalization: NonNullable<Json>
          photo_consent: boolean
          photo_retention_until: string | null
          proof_status: string
          status: string
          total_amount: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel: string
          client_id?: string | null
          created_at?: string
          free_revision_used?: boolean
          id?: string
          marketplace_fee_amount?: number | null
          marketplace_fee_percentage?: number | null
          notes?: string | null
          order_date?: string
          order_number: string
          personalization?: NonNullable<Json>
          photo_consent?: boolean
          photo_retention_until?: string | null
          proof_status?: string
          status?: string
          total_amount?: number | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          channel?: string
          client_id?: string | null
          created_at?: string
          free_revision_used?: boolean
          id?: string
          marketplace_fee_amount?: number | null
          marketplace_fee_percentage?: number | null
          notes?: string | null
          order_date?: string
          order_number?: string
          personalization?: NonNullable<Json>
          photo_consent?: boolean
          photo_retention_until?: string | null
          proof_status?: string
          status?: string
          total_amount?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_accounts: {
        Row: {
          created_at: string
          email: string
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      products: {
        Row: {
          category: string
          collection: string
          color: string | null
          component_notes: string | null
          created_at: string
          description: string
          dimensions: string | null
          filament_grams: number | null
          finishing_cost: number | null
          id: string
          image_url: string | null
          individual_price: number | null
          kind: string
          kit_contents: NonNullable<Json>
          manual_minutes: number | null
          material: string | null
          material_cost: number | null
          measured_cost: number | null
          name: string
          other_cost: number | null
          packaging_cost: number | null
          pending_tests: string | null
          personalization_fields: NonNullable<Json>
          piece_count: number | null
          print_minutes: number | null
          product_type: string
          production_time: string | null
          safety_notes: string | null
          sale_price: number | null
          status: string
          template_id: string | null
          updated_at: string
          usage_limits: string | null
          user_id: string
          variations: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          category?: string
          collection: string
          color?: string | null
          component_notes?: string | null
          created_at?: string
          description?: string
          dimensions?: string | null
          filament_grams?: number | null
          finishing_cost?: number | null
          id?: string
          image_url?: string | null
          individual_price?: number | null
          kind?: string
          kit_contents?: NonNullable<Json>
          manual_minutes?: number | null
          material?: string | null
          material_cost?: number | null
          measured_cost?: number | null
          name: string
          other_cost?: number | null
          packaging_cost?: number | null
          pending_tests?: string | null
          personalization_fields?: NonNullable<Json>
          piece_count?: number | null
          print_minutes?: number | null
          product_type?: string
          production_time?: string | null
          safety_notes?: string | null
          sale_price?: number | null
          status?: string
          template_id?: string | null
          updated_at?: string
          usage_limits?: string | null
          user_id?: string
          variations?: NonNullable<Json>
        }
        Update: {
          category?: string
          collection?: string
          color?: string | null
          component_notes?: string | null
          created_at?: string
          description?: string
          dimensions?: string | null
          filament_grams?: number | null
          finishing_cost?: number | null
          id?: string
          image_url?: string | null
          individual_price?: number | null
          kind?: string
          kit_contents?: NonNullable<Json>
          manual_minutes?: number | null
          material?: string | null
          material_cost?: number | null
          measured_cost?: number | null
          name?: string
          other_cost?: number | null
          packaging_cost?: number | null
          pending_tests?: string | null
          personalization_fields?: NonNullable<Json>
          piece_count?: number | null
          print_minutes?: number | null
          product_type?: string
          production_time?: string | null
          safety_notes?: string | null
          sale_price?: number | null
          status?: string
          template_id?: string | null
          updated_at?: string
          usage_limits?: string | null
          user_id?: string
          variations?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "products_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "catalog_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          preferences: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      storefront_content: {
        Row: {
          brand_name: string
          care_text: string
          created_at: string
          exchange_policy_text: string
          intro_text: string
          privacy_policy_text: string
          production_time_text: string
          shipping_text: string
          store_status: string
          tagline: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          brand_name?: string
          care_text?: string
          created_at?: string
          exchange_policy_text?: string
          intro_text?: string
          privacy_policy_text?: string
          production_time_text?: string
          shipping_text?: string
          store_status?: string
          tagline?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          brand_name?: string
          care_text?: string
          created_at?: string
          exchange_policy_text?: string
          intro_text?: string
          privacy_policy_text?: string
          production_time_text?: string
          shipping_text?: string
          store_status?: string
          tagline?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      public_products: {
        Row: {
          category: string | null
          collection: string | null
          color: string | null
          description: string | null
          dimensions: string | null
          id: string | null
          image_url: string | null
          individual_price: number | null
          kind: string | null
          kit_contents: Json | null
          name: string | null
          personalization_fields: Json | null
          production_time: string | null
          sale_price: number | null
          usage_limits: string | null
          user_id: string | null
          variations: Json | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection?: string | null
          color?: string | null
          description?: string | null
          dimensions?: string | null
          id?: string | null
          image_url?: string | null
          individual_price?: number | null
          kind?: string | null
          kit_contents?: Json | null
          name?: string | null
          personalization_fields?: Json | null
          production_time?: string | null
          sale_price?: number | null
          usage_limits?: string | null
          user_id?: string | null
          variations?: Json | null
        }
        Update: {
          category?: string | null
          collection?: string | null
          color?: string | null
          description?: string | null
          dimensions?: string | null
          id?: string | null
          image_url?: string | null
          individual_price?: number | null
          kind?: string | null
          kit_contents?: Json | null
          name?: string | null
          personalization_fields?: Json | null
          production_time?: string | null
          sale_price?: number | null
          usage_limits?: string | null
          user_id?: string | null
          variations?: Json | null
        }
        Relationships: []
      }
    }
    Functions: {
      claim_owner_access: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_owner: { Args: Record<PropertyKey, never>; Returns: boolean }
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
    Enums: {},
  },
} as const
