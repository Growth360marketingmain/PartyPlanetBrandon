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
      category_filter_config: {
        Row: {
          applies_to_root: string | null
          category_slug: string | null
          created_at: string
          display: string
          enabled: boolean
          facet_key: string
          facet_label: string
          id: string
          options: Json
          position: number
          updated_at: string
        }
        Insert: {
          applies_to_root?: string | null
          category_slug?: string | null
          created_at?: string
          display?: string
          enabled?: boolean
          facet_key: string
          facet_label: string
          id?: string
          options?: Json
          position?: number
          updated_at?: string
        }
        Update: {
          applies_to_root?: string | null
          category_slug?: string | null
          created_at?: string
          display?: string
          enabled?: boolean
          facet_key?: string
          facet_label?: string
          id?: string
          options?: Json
          position?: number
          updated_at?: string
        }
        Relationships: []
      }
      classification_audit: {
        Row: {
          ai_used: boolean
          bucket: string
          confidence: number
          created_at: string
          current_attributes: Json
          current_categories: Json
          current_tags: Json
          current_variations: Json
          id: string
          multi_category: boolean
          needs_review: Json
          product_name: string
          recommended_attributes: Json
          recommended_categories: Json
          recommended_filters: Json
          recommended_variation_selectors: Json
          run_id: string | null
          status: string
          woo_id: number
        }
        Insert: {
          ai_used?: boolean
          bucket: string
          confidence?: number
          created_at?: string
          current_attributes?: Json
          current_categories?: Json
          current_tags?: Json
          current_variations?: Json
          id?: string
          multi_category?: boolean
          needs_review?: Json
          product_name: string
          recommended_attributes?: Json
          recommended_categories?: Json
          recommended_filters?: Json
          recommended_variation_selectors?: Json
          run_id?: string | null
          status?: string
          woo_id: number
        }
        Update: {
          ai_used?: boolean
          bucket?: string
          confidence?: number
          created_at?: string
          current_attributes?: Json
          current_categories?: Json
          current_tags?: Json
          current_variations?: Json
          id?: string
          multi_category?: boolean
          needs_review?: Json
          product_name?: string
          recommended_attributes?: Json
          recommended_categories?: Json
          recommended_filters?: Json
          recommended_variation_selectors?: Json
          run_id?: string | null
          status?: string
          woo_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "classification_audit_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "classification_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      classification_review_queue: {
        Row: {
          ai_used: boolean
          confidence: number
          created_at: string
          current_attributes: Json
          current_categories: Json
          current_tags: Json
          id: string
          product_name: string
          proposed_attributes: Json
          proposed_derived_slugs: Json
          reasons: Json
          source: string
          status: string
          updated_at: string
          woo_id: number
        }
        Insert: {
          ai_used?: boolean
          confidence?: number
          created_at?: string
          current_attributes?: Json
          current_categories?: Json
          current_tags?: Json
          id?: string
          product_name: string
          proposed_attributes?: Json
          proposed_derived_slugs?: Json
          reasons?: Json
          source?: string
          status?: string
          updated_at?: string
          woo_id: number
        }
        Update: {
          ai_used?: boolean
          confidence?: number
          created_at?: string
          current_attributes?: Json
          current_categories?: Json
          current_tags?: Json
          id?: string
          product_name?: string
          proposed_attributes?: Json
          proposed_derived_slugs?: Json
          reasons?: Json
          source?: string
          status?: string
          updated_at?: string
          woo_id?: number
        }
        Relationships: []
      }
      classification_runs: {
        Row: {
          created_at: string
          finished_at: string | null
          id: string
          notes: string | null
          sample_size: number
          started_at: string
          status: string
        }
        Insert: {
          created_at?: string
          finished_at?: string | null
          id?: string
          notes?: string | null
          sample_size?: number
          started_at?: string
          status?: string
        }
        Update: {
          created_at?: string
          finished_at?: string | null
          id?: string
          notes?: string | null
          sample_size?: number
          started_at?: string
          status?: string
        }
        Relationships: []
      }
      normalization_dictionary: {
        Row: {
          confidence: number
          created_at: string
          id: string
          kind: string
          normalized_group: string | null
          normalized_value: string
          notes: string | null
          raw_value: string
          reviewed: boolean
          source: string
          updated_at: string
        }
        Insert: {
          confidence?: number
          created_at?: string
          id?: string
          kind: string
          normalized_group?: string | null
          normalized_value: string
          notes?: string | null
          raw_value: string
          reviewed?: boolean
          source?: string
          updated_at?: string
        }
        Update: {
          confidence?: number
          created_at?: string
          id?: string
          kind?: string
          normalized_group?: string | null
          normalized_value?: string
          notes?: string | null
          raw_value?: string
          reviewed?: boolean
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      normalization_unmapped: {
        Row: {
          example_product_id: string | null
          example_product_name: string | null
          first_seen_at: string
          id: string
          kind: string
          last_seen_at: string
          occurrences: number
          raw_value: string
          resolved: boolean
        }
        Insert: {
          example_product_id?: string | null
          example_product_name?: string | null
          first_seen_at?: string
          id?: string
          kind: string
          last_seen_at?: string
          occurrences?: number
          raw_value: string
          resolved?: boolean
        }
        Update: {
          example_product_id?: string | null
          example_product_name?: string | null
          first_seen_at?: string
          id?: string
          kind?: string
          last_seen_at?: string
          occurrences?: number
          raw_value?: string
          resolved?: boolean
        }
        Relationships: []
      }
      products: {
        Row: {
          age_group: string | null
          attribute_sources: Json
          audience_gender: string | null
          balloon_type: string | null
          best_seller: boolean
          brand: string | null
          catalog_visibility: string | null
          category_ids: number[]
          category_names: string[]
          category_paths: string[]
          category_slugs: string[]
          character_name: string[]
          color_exact: string[]
          color_family: string[]
          created_at: string
          date_created: string | null
          date_modified: string | null
          decade: string | null
          delivery_available: boolean
          derived_category_slugs: string[]
          dietary: string[]
          featured: boolean
          finish: string | null
          flavor: string[]
          full_payload: Json | null
          holiday: string[]
          id: string
          indoor_outdoor: string | null
          inflation_type: string | null
          license: string[]
          local_pickup_available: boolean
          main_image_alt: string | null
          main_image_url: string | null
          material: string[]
          name: string
          needs_category_review: boolean
          occasion: string[]
          on_sale: boolean
          pack_count: number | null
          placement: string | null
          price: number | null
          primary_category_id: number | null
          primary_category_slug: string | null
          product_type: string | null
          product_type_norm: string | null
          regular_price: number | null
          reusable_disposable: string | null
          sale_price: number | null
          search_text: unknown
          season: string | null
          shape: string | null
          short_description: string | null
          size_group: string | null
          size_norm: string[]
          sku: string | null
          slug: string
          status: string | null
          stock_status: string | null
          tags_norm: string[]
          theme: string[]
          total_sales: number
          updated_at: string
          variation_sizes: string[]
          woo_id: number
        }
        Insert: {
          age_group?: string | null
          attribute_sources?: Json
          audience_gender?: string | null
          balloon_type?: string | null
          best_seller?: boolean
          brand?: string | null
          catalog_visibility?: string | null
          category_ids?: number[]
          category_names?: string[]
          category_paths?: string[]
          category_slugs?: string[]
          character_name?: string[]
          color_exact?: string[]
          color_family?: string[]
          created_at?: string
          date_created?: string | null
          date_modified?: string | null
          decade?: string | null
          delivery_available?: boolean
          derived_category_slugs?: string[]
          dietary?: string[]
          featured?: boolean
          finish?: string | null
          flavor?: string[]
          full_payload?: Json | null
          holiday?: string[]
          id?: string
          indoor_outdoor?: string | null
          inflation_type?: string | null
          license?: string[]
          local_pickup_available?: boolean
          main_image_alt?: string | null
          main_image_url?: string | null
          material?: string[]
          name: string
          needs_category_review?: boolean
          occasion?: string[]
          on_sale?: boolean
          pack_count?: number | null
          placement?: string | null
          price?: number | null
          primary_category_id?: number | null
          primary_category_slug?: string | null
          product_type?: string | null
          product_type_norm?: string | null
          regular_price?: number | null
          reusable_disposable?: string | null
          sale_price?: number | null
          search_text?: unknown
          season?: string | null
          shape?: string | null
          short_description?: string | null
          size_group?: string | null
          size_norm?: string[]
          sku?: string | null
          slug: string
          status?: string | null
          stock_status?: string | null
          tags_norm?: string[]
          theme?: string[]
          total_sales?: number
          updated_at?: string
          variation_sizes?: string[]
          woo_id: number
        }
        Update: {
          age_group?: string | null
          attribute_sources?: Json
          audience_gender?: string | null
          balloon_type?: string | null
          best_seller?: boolean
          brand?: string | null
          catalog_visibility?: string | null
          category_ids?: number[]
          category_names?: string[]
          category_paths?: string[]
          category_slugs?: string[]
          character_name?: string[]
          color_exact?: string[]
          color_family?: string[]
          created_at?: string
          date_created?: string | null
          date_modified?: string | null
          decade?: string | null
          delivery_available?: boolean
          derived_category_slugs?: string[]
          dietary?: string[]
          featured?: boolean
          finish?: string | null
          flavor?: string[]
          full_payload?: Json | null
          holiday?: string[]
          id?: string
          indoor_outdoor?: string | null
          inflation_type?: string | null
          license?: string[]
          local_pickup_available?: boolean
          main_image_alt?: string | null
          main_image_url?: string | null
          material?: string[]
          name?: string
          needs_category_review?: boolean
          occasion?: string[]
          on_sale?: boolean
          pack_count?: number | null
          placement?: string | null
          price?: number | null
          primary_category_id?: number | null
          primary_category_slug?: string | null
          product_type?: string | null
          product_type_norm?: string | null
          regular_price?: number | null
          reusable_disposable?: string | null
          sale_price?: number | null
          search_text?: unknown
          season?: string | null
          shape?: string | null
          short_description?: string | null
          size_group?: string | null
          size_norm?: string[]
          sku?: string | null
          slug?: string
          status?: string | null
          stock_status?: string | null
          tags_norm?: string[]
          theme?: string[]
          total_sales?: number
          updated_at?: string
          variation_sizes?: string[]
          woo_id?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sync_jobs: {
        Row: {
          categories_synced: number
          error: string | null
          id: string
          kind: string
          last_synced_page: number
          per_page: number
          products_synced: number
          started_at: string
          status: string
          total_pages: number | null
          updated_at: string
        }
        Insert: {
          categories_synced?: number
          error?: string | null
          id?: string
          kind: string
          last_synced_page?: number
          per_page?: number
          products_synced?: number
          started_at?: string
          status?: string
          total_pages?: number | null
          updated_at?: string
        }
        Update: {
          categories_synced?: number
          error?: string | null
          id?: string
          kind?: string
          last_synced_page?: number
          per_page?: number
          products_synced?: number
          started_at?: string
          status?: string
          total_pages?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      sync_runs: {
        Row: {
          categories_synced: number
          duration_ms: number | null
          error_message: string | null
          finished_at: string | null
          id: string
          kind: string
          products_synced: number
          started_at: string
          status: string
          triggered_by: string | null
        }
        Insert: {
          categories_synced?: number
          duration_ms?: number | null
          error_message?: string | null
          finished_at?: string | null
          id?: string
          kind: string
          products_synced?: number
          started_at?: string
          status: string
          triggered_by?: string | null
        }
        Update: {
          categories_synced?: number
          duration_ms?: number | null
          error_message?: string | null
          finished_at?: string | null
          id?: string
          kind?: string
          products_synced?: number
          started_at?: string
          status?: string
          triggered_by?: string | null
        }
        Relationships: []
      }
      sync_state: {
        Row: {
          failed_pages: number[]
          id: number
          last_error: string | null
          last_error_page: number | null
          last_run_at: string | null
          last_success_at: string | null
          next_page: number
          per_page: number
          phase: string
          total_pages: number | null
          updated_at: string
        }
        Insert: {
          failed_pages?: number[]
          id?: number
          last_error?: string | null
          last_error_page?: number | null
          last_run_at?: string | null
          last_success_at?: string | null
          next_page?: number
          per_page?: number
          phase?: string
          total_pages?: number | null
          updated_at?: string
        }
        Update: {
          failed_pages?: number[]
          id?: number
          last_error?: string | null
          last_error_page?: number | null
          last_run_at?: string | null
          last_success_at?: string | null
          next_page?: number
          per_page?: number
          phase?: string
          total_pages?: number | null
          updated_at?: string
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
      value_approvals: {
        Row: {
          approved: boolean
          approved_at: string | null
          approved_by: string | null
          confidence: number
          created_at: string
          id: string
          kind: string
          normalized_value: string | null
          raw_value: string
          reason: string | null
          reviewed: boolean
          source: string
          updated_at: string
        }
        Insert: {
          approved?: boolean
          approved_at?: string | null
          approved_by?: string | null
          confidence?: number
          created_at?: string
          id?: string
          kind: string
          normalized_value?: string | null
          raw_value: string
          reason?: string | null
          reviewed?: boolean
          source?: string
          updated_at?: string
        }
        Update: {
          approved?: boolean
          approved_at?: string | null
          approved_by?: string | null
          confidence?: number
          created_at?: string
          id?: string
          kind?: string
          normalized_value?: string | null
          raw_value?: string
          reason?: string | null
          reviewed?: boolean
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      virtual_product_groups: {
        Row: {
          approved: boolean
          base_name: string
          confidence: number
          created_at: string
          display_name: string
          effective_category_slugs: string[]
          grouping_type: string
          id: string
          image_url: string | null
          primary_category_slugs: string[]
          product_type: string
          reasons: Json
          reviewed: boolean
          shared_attributes: Json
          slug: string | null
          status: string
          updated_at: string
          warnings: Json
        }
        Insert: {
          approved?: boolean
          base_name: string
          confidence?: number
          created_at?: string
          display_name: string
          effective_category_slugs?: string[]
          grouping_type: string
          id?: string
          image_url?: string | null
          primary_category_slugs?: string[]
          product_type: string
          reasons?: Json
          reviewed?: boolean
          shared_attributes?: Json
          slug?: string | null
          status?: string
          updated_at?: string
          warnings?: Json
        }
        Update: {
          approved?: boolean
          base_name?: string
          confidence?: number
          created_at?: string
          display_name?: string
          effective_category_slugs?: string[]
          grouping_type?: string
          id?: string
          image_url?: string | null
          primary_category_slugs?: string[]
          product_type?: string
          reasons?: Json
          reviewed?: boolean
          shared_attributes?: Json
          slug?: string | null
          status?: string
          updated_at?: string
          warnings?: Json
        }
        Relationships: []
      }
      virtual_product_options: {
        Row: {
          created_at: string
          id: string
          image_url: string | null
          normalized_color_exact: string | null
          normalized_color_family: string | null
          normalized_size: string | null
          option_label: string
          option_type: string
          position: number
          price: number | null
          sale_price: number | null
          sku: string | null
          source_product_title: string | null
          source_type: string
          stock_quantity: number | null
          stock_status: string | null
          updated_at: string
          virtual_group_id: string
          woo_product_id: number
          woo_variation_id: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          image_url?: string | null
          normalized_color_exact?: string | null
          normalized_color_family?: string | null
          normalized_size?: string | null
          option_label: string
          option_type: string
          position?: number
          price?: number | null
          sale_price?: number | null
          sku?: string | null
          source_product_title?: string | null
          source_type?: string
          stock_quantity?: number | null
          stock_status?: string | null
          updated_at?: string
          virtual_group_id: string
          woo_product_id: number
          woo_variation_id?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string | null
          normalized_color_exact?: string | null
          normalized_color_family?: string | null
          normalized_size?: string | null
          option_label?: string
          option_type?: string
          position?: number
          price?: number | null
          sale_price?: number | null
          sku?: string | null
          source_product_title?: string | null
          source_type?: string
          stock_quantity?: number | null
          stock_status?: string | null
          updated_at?: string
          virtual_group_id?: string
          woo_product_id?: number
          woo_variation_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "virtual_product_options_virtual_group_id_fkey"
            columns: ["virtual_group_id"]
            isOneToOne: false
            referencedRelation: "virtual_product_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      woo_categories: {
        Row: {
          ancestor_ids: number[]
          ancestor_names: string[]
          ancestor_slugs: string[]
          created_at: string
          depth: number
          descendant_product_count: number
          description: string | null
          id: number
          image_url: string | null
          menu_order: number
          name: string
          parent_id: number | null
          product_count: number
          slug: string
          updated_at: string
        }
        Insert: {
          ancestor_ids?: number[]
          ancestor_names?: string[]
          ancestor_slugs?: string[]
          created_at?: string
          depth?: number
          descendant_product_count?: number
          description?: string | null
          id: number
          image_url?: string | null
          menu_order?: number
          name: string
          parent_id?: number | null
          product_count?: number
          slug: string
          updated_at?: string
        }
        Update: {
          ancestor_ids?: number[]
          ancestor_names?: string[]
          ancestor_slugs?: string[]
          created_at?: string
          depth?: number
          descendant_product_count?: number
          description?: string | null
          id?: number
          image_url?: string | null
          menu_order?: number
          name?: string
          parent_id?: number | null
          product_count?: number
          slug?: string
          updated_at?: string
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
      log_unmapped: {
        Args: {
          _kind: string
          _product_id: string
          _product_name: string
          _raw: string
        }
        Returns: undefined
      }
      recompute_category_counts: { Args: never; Returns: undefined }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
