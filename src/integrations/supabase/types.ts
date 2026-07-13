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
          key: string
          updated_at: string
          updated_by: string | null
          value: string
        }
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: string
        }
        Relationships: []
      }
      bouquet_customizer_config: {
        Row: {
          config: Json
          created_at: string
          enabled: boolean
          field_key: string
          field_type: string
          help_text: string | null
          id: string
          label: string
          options: Json
          position: number
          required: boolean
          updated_at: string
        }
        Insert: {
          config?: Json
          created_at?: string
          enabled?: boolean
          field_key: string
          field_type?: string
          help_text?: string | null
          id?: string
          label: string
          options?: Json
          position?: number
          required?: boolean
          updated_at?: string
        }
        Update: {
          config?: Json
          created_at?: string
          enabled?: boolean
          field_key?: string
          field_type?: string
          help_text?: string | null
          id?: string
          label?: string
          options?: Json
          position?: number
          required?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      bouquet_rules: {
        Row: {
          allowed_balloon_types: string[]
          allowed_color_families: string[]
          allowed_slot_keys: string[]
          bag_count: number
          bag_included: boolean
          bag_required: boolean
          bag_unit_price: number
          bag_woo_product_id: number | null
          content_generated_at: string | null
          content_status: string
          created_at: string
          description_md: string | null
          enabled: boolean
          fulfillment_modes: string[]
          id: string
          latex_category_slugs: string[]
          latex_color_families: string[]
          latex_count: number
          latex_woo_ids: number[]
          max_balloons: number | null
          max_latex_colors: number
          min_balloons: number | null
          notes: string | null
          product_slug: string | null
          require_local_only: boolean
          reviews: Json
          star_category_slugs: string[]
          star_count: number
          star_woo_ids: number[]
          template_slug: string | null
          topper_category_slugs: string[]
          topper_count: number
          topper_pick_mode: string
          topper_pool_labels: string[]
          topper_woo_ids: number[]
          treatment_enabled: boolean
          treatment_flat_price: number
          treatment_helper: string
          treatment_label: string
          treatment_per_balloon_price: number
          updated_at: string
          weight_category_slugs: string[]
          weight_count: number
          weight_woo_ids: number[]
          what_you_get: Json
          woo_product_id: number
        }
        Insert: {
          allowed_balloon_types?: string[]
          allowed_color_families?: string[]
          allowed_slot_keys?: string[]
          bag_count?: number
          bag_included?: boolean
          bag_required?: boolean
          bag_unit_price?: number
          bag_woo_product_id?: number | null
          content_generated_at?: string | null
          content_status?: string
          created_at?: string
          description_md?: string | null
          enabled?: boolean
          fulfillment_modes?: string[]
          id?: string
          latex_category_slugs?: string[]
          latex_color_families?: string[]
          latex_count?: number
          latex_woo_ids?: number[]
          max_balloons?: number | null
          max_latex_colors?: number
          min_balloons?: number | null
          notes?: string | null
          product_slug?: string | null
          require_local_only?: boolean
          reviews?: Json
          star_category_slugs?: string[]
          star_count?: number
          star_woo_ids?: number[]
          template_slug?: string | null
          topper_category_slugs?: string[]
          topper_count?: number
          topper_pick_mode?: string
          topper_pool_labels?: string[]
          topper_woo_ids?: number[]
          treatment_enabled?: boolean
          treatment_flat_price?: number
          treatment_helper?: string
          treatment_label?: string
          treatment_per_balloon_price?: number
          updated_at?: string
          weight_category_slugs?: string[]
          weight_count?: number
          weight_woo_ids?: number[]
          what_you_get?: Json
          woo_product_id: number
        }
        Update: {
          allowed_balloon_types?: string[]
          allowed_color_families?: string[]
          allowed_slot_keys?: string[]
          bag_count?: number
          bag_included?: boolean
          bag_required?: boolean
          bag_unit_price?: number
          bag_woo_product_id?: number | null
          content_generated_at?: string | null
          content_status?: string
          created_at?: string
          description_md?: string | null
          enabled?: boolean
          fulfillment_modes?: string[]
          id?: string
          latex_category_slugs?: string[]
          latex_color_families?: string[]
          latex_count?: number
          latex_woo_ids?: number[]
          max_balloons?: number | null
          max_latex_colors?: number
          min_balloons?: number | null
          notes?: string | null
          product_slug?: string | null
          require_local_only?: boolean
          reviews?: Json
          star_category_slugs?: string[]
          star_count?: number
          star_woo_ids?: number[]
          template_slug?: string | null
          topper_category_slugs?: string[]
          topper_count?: number
          topper_pick_mode?: string
          topper_pool_labels?: string[]
          topper_woo_ids?: number[]
          treatment_enabled?: boolean
          treatment_flat_price?: number
          treatment_helper?: string
          treatment_label?: string
          treatment_per_balloon_price?: number
          updated_at?: string
          weight_category_slugs?: string[]
          weight_count?: number
          weight_woo_ids?: number[]
          what_you_get?: Json
          woo_product_id?: number
        }
        Relationships: []
      }
      bouquet_slot_items: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          position: number
          slot_id: string
          woo_product_id: number
        }
        Insert: {
          created_at?: string
          enabled?: boolean
          id?: string
          position?: number
          slot_id: string
          woo_product_id: number
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          position?: number
          slot_id?: string
          woo_product_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "bouquet_slot_items_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "bouquet_slots"
            referencedColumns: ["id"]
          },
        ]
      }
      bouquet_slots: {
        Row: {
          col_index: number
          created_at: string
          enabled: boolean
          helper_text: string | null
          id: string
          label: string
          optional_label: string | null
          position: number
          required: boolean
          row_index: number
          slot_key: string
          slot_type: string
          updated_at: string
        }
        Insert: {
          col_index?: number
          created_at?: string
          enabled?: boolean
          helper_text?: string | null
          id?: string
          label: string
          optional_label?: string | null
          position?: number
          required?: boolean
          row_index?: number
          slot_key: string
          slot_type: string
          updated_at?: string
        }
        Update: {
          col_index?: number
          created_at?: string
          enabled?: boolean
          helper_text?: string | null
          id?: string
          label?: string
          optional_label?: string | null
          position?: number
          required?: boolean
          row_index?: number
          slot_key?: string
          slot_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      bouquet_template_slots: {
        Row: {
          accepts: string
          clip_shape: string | null
          created_at: string
          h: number
          id: string
          mask_cx_pct: number
          mask_cy_pct: number
          mask_rotation: number
          mask_rx_pct: number
          mask_ry_pct: number
          position: number
          rotation: number
          slot_key: string
          template_id: string
          updated_at: string
          w: number
          x: number
          y: number
          z_index: number
        }
        Insert: {
          accepts: string
          clip_shape?: string | null
          created_at?: string
          h?: number
          id?: string
          mask_cx_pct?: number
          mask_cy_pct?: number
          mask_rotation?: number
          mask_rx_pct?: number
          mask_ry_pct?: number
          position?: number
          rotation?: number
          slot_key: string
          template_id: string
          updated_at?: string
          w?: number
          x?: number
          y?: number
          z_index?: number
        }
        Update: {
          accepts?: string
          clip_shape?: string | null
          created_at?: string
          h?: number
          id?: string
          mask_cx_pct?: number
          mask_cy_pct?: number
          mask_rotation?: number
          mask_rx_pct?: number
          mask_ry_pct?: number
          position?: number
          rotation?: number
          slot_key?: string
          template_id?: string
          updated_at?: string
          w?: number
          x?: number
          y?: number
          z_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "bouquet_template_slots_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "bouquet_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      bouquet_templates: {
        Row: {
          base_image_url: string
          canvas_h: number
          canvas_w: number
          created_at: string
          id: string
          name: string
          overlay_image_url: string | null
          slug: string
          updated_at: string
        }
        Insert: {
          base_image_url: string
          canvas_h?: number
          canvas_w?: number
          created_at?: string
          id?: string
          name: string
          overlay_image_url?: string | null
          slug: string
          updated_at?: string
        }
        Update: {
          base_image_url?: string
          canvas_h?: number
          canvas_w?: number
          created_at?: string
          id?: string
          name?: string
          overlay_image_url?: string | null
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      category_aliases: {
        Row: {
          alias_term: string
          category_id: number
          confidence_weight: number
          created_at: string
          id: string
          match_type: string
          updated_at: string
        }
        Insert: {
          alias_term: string
          category_id: number
          confidence_weight?: number
          created_at?: string
          id?: string
          match_type?: string
          updated_at?: string
        }
        Update: {
          alias_term?: string
          category_id?: number
          confidence_weight?: number
          created_at?: string
          id?: string
          match_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "category_aliases_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "woo_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      category_coverage: {
        Row: {
          category_id: number
          category_name: string
          category_path: string
          created_at: string
          force_hidden: boolean
          force_visible: boolean
          last_checked_at: string
          minimum_products_required: number
          product_count: number
          status: string
          updated_at: string
          visible_in_main_nav: boolean
          visible_in_mega_menu: boolean
          visible_on_frontend: boolean
        }
        Insert: {
          category_id: number
          category_name?: string
          category_path?: string
          created_at?: string
          force_hidden?: boolean
          force_visible?: boolean
          last_checked_at?: string
          minimum_products_required?: number
          product_count?: number
          status?: string
          updated_at?: string
          visible_in_main_nav?: boolean
          visible_in_mega_menu?: boolean
          visible_on_frontend?: boolean
        }
        Update: {
          category_id?: number
          category_name?: string
          category_path?: string
          created_at?: string
          force_hidden?: boolean
          force_visible?: boolean
          last_checked_at?: string
          minimum_products_required?: number
          product_count?: number
          status?: string
          updated_at?: string
          visible_in_main_nav?: boolean
          visible_in_mega_menu?: boolean
          visible_on_frontend?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "category_coverage_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: true
            referencedRelation: "woo_categories"
            referencedColumns: ["id"]
          },
        ]
      }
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
      category_filter_config_archive_20260505: {
        Row: {
          applies_to_root: string | null
          category_slug: string | null
          created_at: string | null
          display: string | null
          enabled: boolean | null
          facet_key: string | null
          facet_label: string | null
          id: string | null
          options: Json | null
          position: number | null
          updated_at: string | null
        }
        Insert: {
          applies_to_root?: string | null
          category_slug?: string | null
          created_at?: string | null
          display?: string | null
          enabled?: boolean | null
          facet_key?: string | null
          facet_label?: string | null
          id?: string | null
          options?: Json | null
          position?: number | null
          updated_at?: string | null
        }
        Update: {
          applies_to_root?: string | null
          category_slug?: string | null
          created_at?: string | null
          display?: string | null
          enabled?: boolean | null
          facet_key?: string | null
          facet_label?: string | null
          id?: string | null
          options?: Json | null
          position?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      category_slug_overrides: {
        Row: {
          clean_audience: string[]
          clean_balloon_size: string[]
          clean_balloon_type: string[]
          clean_character: string[]
          clean_color_family: string[]
          clean_holiday: string[]
          clean_occasion: string[]
          clean_product_type: string[]
          clean_subcategory: string | null
          clean_theme: string[]
          created_at: string
          description: string | null
          display_name: string | null
          enabled: boolean
          id: string
          match_mode: string
          notes: string | null
          parent_department: string | null
          position: number
          updated_at: string
          url_slug: string
        }
        Insert: {
          clean_audience?: string[]
          clean_balloon_size?: string[]
          clean_balloon_type?: string[]
          clean_character?: string[]
          clean_color_family?: string[]
          clean_holiday?: string[]
          clean_occasion?: string[]
          clean_product_type?: string[]
          clean_subcategory?: string | null
          clean_theme?: string[]
          created_at?: string
          description?: string | null
          display_name?: string | null
          enabled?: boolean
          id?: string
          match_mode?: string
          notes?: string | null
          parent_department?: string | null
          position?: number
          updated_at?: string
          url_slug: string
        }
        Update: {
          clean_audience?: string[]
          clean_balloon_size?: string[]
          clean_balloon_type?: string[]
          clean_character?: string[]
          clean_color_family?: string[]
          clean_holiday?: string[]
          clean_occasion?: string[]
          clean_product_type?: string[]
          clean_subcategory?: string | null
          clean_theme?: string[]
          created_at?: string
          description?: string | null
          display_name?: string | null
          enabled?: boolean
          id?: string
          match_mode?: string
          notes?: string | null
          parent_department?: string | null
          position?: number
          updated_at?: string
          url_slug?: string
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
      classification_audit_archive_20260505: {
        Row: {
          ai_used: boolean | null
          bucket: string | null
          confidence: number | null
          created_at: string | null
          current_attributes: Json | null
          current_categories: Json | null
          current_tags: Json | null
          current_variations: Json | null
          id: string | null
          multi_category: boolean | null
          needs_review: Json | null
          product_name: string | null
          recommended_attributes: Json | null
          recommended_categories: Json | null
          recommended_filters: Json | null
          recommended_variation_selectors: Json | null
          run_id: string | null
          status: string | null
          woo_id: number | null
        }
        Insert: {
          ai_used?: boolean | null
          bucket?: string | null
          confidence?: number | null
          created_at?: string | null
          current_attributes?: Json | null
          current_categories?: Json | null
          current_tags?: Json | null
          current_variations?: Json | null
          id?: string | null
          multi_category?: boolean | null
          needs_review?: Json | null
          product_name?: string | null
          recommended_attributes?: Json | null
          recommended_categories?: Json | null
          recommended_filters?: Json | null
          recommended_variation_selectors?: Json | null
          run_id?: string | null
          status?: string | null
          woo_id?: number | null
        }
        Update: {
          ai_used?: boolean | null
          bucket?: string | null
          confidence?: number | null
          created_at?: string | null
          current_attributes?: Json | null
          current_categories?: Json | null
          current_tags?: Json | null
          current_variations?: Json | null
          id?: string | null
          multi_category?: boolean | null
          needs_review?: Json | null
          product_name?: string | null
          recommended_attributes?: Json | null
          recommended_categories?: Json | null
          recommended_filters?: Json | null
          recommended_variation_selectors?: Json | null
          run_id?: string | null
          status?: string | null
          woo_id?: number | null
        }
        Relationships: []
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
      classification_review_queue_archive_20260505: {
        Row: {
          ai_used: boolean | null
          confidence: number | null
          created_at: string | null
          current_attributes: Json | null
          current_categories: Json | null
          current_tags: Json | null
          id: string | null
          product_name: string | null
          proposed_attributes: Json | null
          proposed_derived_slugs: Json | null
          reasons: Json | null
          source: string | null
          status: string | null
          updated_at: string | null
          woo_id: number | null
        }
        Insert: {
          ai_used?: boolean | null
          confidence?: number | null
          created_at?: string | null
          current_attributes?: Json | null
          current_categories?: Json | null
          current_tags?: Json | null
          id?: string | null
          product_name?: string | null
          proposed_attributes?: Json | null
          proposed_derived_slugs?: Json | null
          reasons?: Json | null
          source?: string | null
          status?: string | null
          updated_at?: string | null
          woo_id?: number | null
        }
        Update: {
          ai_used?: boolean | null
          confidence?: number | null
          created_at?: string | null
          current_attributes?: Json | null
          current_categories?: Json | null
          current_tags?: Json | null
          id?: string | null
          product_name?: string | null
          proposed_attributes?: Json | null
          proposed_derived_slugs?: Json | null
          reasons?: Json | null
          source?: string | null
          status?: string | null
          updated_at?: string | null
          woo_id?: number | null
        }
        Relationships: []
      }
      classification_rules: {
        Row: {
          confidence_weight: number | null
          created_at: string | null
          field_name: string
          id: string
          is_active: boolean | null
          match_value: string
          notes: string | null
          pattern: string
          priority: number | null
          source_field: string | null
          updated_at: string | null
        }
        Insert: {
          confidence_weight?: number | null
          created_at?: string | null
          field_name: string
          id?: string
          is_active?: boolean | null
          match_value: string
          notes?: string | null
          pattern: string
          priority?: number | null
          source_field?: string | null
          updated_at?: string | null
        }
        Update: {
          confidence_weight?: number | null
          created_at?: string | null
          field_name?: string
          id?: string
          is_active?: boolean | null
          match_value?: string
          notes?: string | null
          pattern?: string
          priority?: number | null
          source_field?: string | null
          updated_at?: string | null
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
      classification_runs_archive_20260505: {
        Row: {
          created_at: string | null
          finished_at: string | null
          id: string | null
          notes: string | null
          sample_size: number | null
          started_at: string | null
          status: string | null
        }
        Insert: {
          created_at?: string | null
          finished_at?: string | null
          id?: string | null
          notes?: string | null
          sample_size?: number | null
          started_at?: string | null
          status?: string | null
        }
        Update: {
          created_at?: string | null
          finished_at?: string | null
          id?: string | null
          notes?: string | null
          sample_size?: number | null
          started_at?: string | null
          status?: string | null
        }
        Relationships: []
      }
      delivery_bookings: {
        Row: {
          address: string | null
          city: string | null
          created_at: string
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          delivery_date: string
          distance_miles: number | null
          id: string
          notes: string | null
          postal_code: string | null
          price_cents: number | null
          state: string | null
          status: string
          updated_at: string
          window_end: string
          window_start: string
          woo_order_id: string | null
        }
        Insert: {
          address?: string | null
          city?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          delivery_date: string
          distance_miles?: number | null
          id?: string
          notes?: string | null
          postal_code?: string | null
          price_cents?: number | null
          state?: string | null
          status?: string
          updated_at?: string
          window_end: string
          window_start: string
          woo_order_id?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          delivery_date?: string
          distance_miles?: number | null
          id?: string
          notes?: string | null
          postal_code?: string | null
          price_cents?: number | null
          state?: string | null
          status?: string
          updated_at?: string
          window_end?: string
          window_start?: string
          woo_order_id?: string | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      filter_taxonomy: {
        Row: {
          applies_to_category: string[] | null
          created_at: string | null
          display_label: string
          filter_group: string
          filter_value: string
          id: string
          is_active: boolean | null
          parent_value: string | null
          slug: string
          sort_order: number | null
          updated_at: string | null
        }
        Insert: {
          applies_to_category?: string[] | null
          created_at?: string | null
          display_label: string
          filter_group: string
          filter_value: string
          id?: string
          is_active?: boolean | null
          parent_value?: string | null
          slug: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          applies_to_category?: string[] | null
          created_at?: string | null
          display_label?: string
          filter_group?: string
          filter_value?: string
          id?: string
          is_active?: boolean | null
          parent_value?: string | null
          slug?: string
          sort_order?: number | null
          updated_at?: string | null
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
      normalization_dictionary_archive_20260505: {
        Row: {
          confidence: number | null
          created_at: string | null
          id: string | null
          kind: string | null
          normalized_group: string | null
          normalized_value: string | null
          notes: string | null
          raw_value: string | null
          reviewed: boolean | null
          source: string | null
          updated_at: string | null
        }
        Insert: {
          confidence?: number | null
          created_at?: string | null
          id?: string | null
          kind?: string | null
          normalized_group?: string | null
          normalized_value?: string | null
          notes?: string | null
          raw_value?: string | null
          reviewed?: boolean | null
          source?: string | null
          updated_at?: string | null
        }
        Update: {
          confidence?: number | null
          created_at?: string | null
          id?: string | null
          kind?: string | null
          normalized_group?: string | null
          normalized_value?: string | null
          notes?: string | null
          raw_value?: string | null
          reviewed?: boolean | null
          source?: string | null
          updated_at?: string | null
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
      normalization_unmapped_archive_20260505: {
        Row: {
          example_product_id: string | null
          example_product_name: string | null
          first_seen_at: string | null
          id: string | null
          kind: string | null
          last_seen_at: string | null
          occurrences: number | null
          raw_value: string | null
          resolved: boolean | null
        }
        Insert: {
          example_product_id?: string | null
          example_product_name?: string | null
          first_seen_at?: string | null
          id?: string | null
          kind?: string | null
          last_seen_at?: string | null
          occurrences?: number | null
          raw_value?: string | null
          resolved?: boolean | null
        }
        Update: {
          example_product_id?: string | null
          example_product_name?: string | null
          first_seen_at?: string | null
          id?: string | null
          kind?: string | null
          last_seen_at?: string | null
          occurrences?: number | null
          raw_value?: string | null
          resolved?: boolean | null
        }
        Relationships: []
      }
      orders: {
        Row: {
          created_at: string
          currency: string
          customer_name: string | null
          date_completed: string | null
          date_paid: string | null
          discount_total: number
          email: string | null
          fulfillment: string | null
          id: string
          meta: Json
          order_number: string | null
          payment_status: string | null
          shipping_carrier: string | null
          shipping_total: number
          shipping_tracking: string | null
          status: string
          subtotal: number
          tax_total: number
          total: number
          tracking_url: string | null
          transaction_id: string | null
          updated_at: string
          woo_order_id: number
        }
        Insert: {
          created_at?: string
          currency?: string
          customer_name?: string | null
          date_completed?: string | null
          date_paid?: string | null
          discount_total?: number
          email?: string | null
          fulfillment?: string | null
          id?: string
          meta?: Json
          order_number?: string | null
          payment_status?: string | null
          shipping_carrier?: string | null
          shipping_total?: number
          shipping_tracking?: string | null
          status?: string
          subtotal?: number
          tax_total?: number
          total?: number
          tracking_url?: string | null
          transaction_id?: string | null
          updated_at?: string
          woo_order_id: number
        }
        Update: {
          created_at?: string
          currency?: string
          customer_name?: string | null
          date_completed?: string | null
          date_paid?: string | null
          discount_total?: number
          email?: string | null
          fulfillment?: string | null
          id?: string
          meta?: Json
          order_number?: string | null
          payment_status?: string | null
          shipping_carrier?: string | null
          shipping_total?: number
          shipping_tracking?: string | null
          status?: string
          subtotal?: number
          tax_total?: number
          total?: number
          tracking_url?: string | null
          transaction_id?: string | null
          updated_at?: string
          woo_order_id?: number
        }
        Relationships: []
      }
      product_category_assignments: {
        Row: {
          approved: boolean
          assignment_source: string
          assignment_type: string
          category_id: number
          confidence_score: number
          created_at: string
          id: string
          manual_override: boolean
          needs_review: boolean
          review_reason: string | null
          updated_at: string
          woo_product_id: number
        }
        Insert: {
          approved?: boolean
          assignment_source?: string
          assignment_type?: string
          category_id: number
          confidence_score?: number
          created_at?: string
          id?: string
          manual_override?: boolean
          needs_review?: boolean
          review_reason?: string | null
          updated_at?: string
          woo_product_id: number
        }
        Update: {
          approved?: boolean
          assignment_source?: string
          assignment_type?: string
          category_id?: number
          confidence_score?: number
          created_at?: string
          id?: string
          manual_override?: boolean
          needs_review?: boolean
          review_reason?: string | null
          updated_at?: string
          woo_product_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_category_assignments_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "woo_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      product_filter_overrides: {
        Row: {
          created_at: string | null
          created_by: string | null
          field_name: string
          id: string
          note: string | null
          override_array: string[] | null
          override_value: string | null
          updated_at: string | null
          woo_product_id: number
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          field_name: string
          id?: string
          note?: string | null
          override_array?: string[] | null
          override_value?: string | null
          updated_at?: string | null
          woo_product_id: number
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          field_name?: string
          id?: string
          note?: string | null
          override_array?: string[] | null
          override_value?: string | null
          updated_at?: string | null
          woo_product_id?: number
        }
        Relationships: []
      }
      product_variations: {
        Row: {
          attributes: Json
          created_at: string
          date_modified: string | null
          full_payload: Json | null
          id: string
          image_alt: string | null
          image_url: string | null
          manage_stock: boolean
          on_sale: boolean
          position: number
          price: number | null
          product_id: string | null
          regular_price: number | null
          sale_price: number | null
          sku: string | null
          status: string
          stock_quantity: number | null
          stock_status: string | null
          updated_at: string
          woo_product_id: number
          woo_variation_id: number
        }
        Insert: {
          attributes?: Json
          created_at?: string
          date_modified?: string | null
          full_payload?: Json | null
          id?: string
          image_alt?: string | null
          image_url?: string | null
          manage_stock?: boolean
          on_sale?: boolean
          position?: number
          price?: number | null
          product_id?: string | null
          regular_price?: number | null
          sale_price?: number | null
          sku?: string | null
          status?: string
          stock_quantity?: number | null
          stock_status?: string | null
          updated_at?: string
          woo_product_id: number
          woo_variation_id: number
        }
        Update: {
          attributes?: Json
          created_at?: string
          date_modified?: string | null
          full_payload?: Json | null
          id?: string
          image_alt?: string | null
          image_url?: string | null
          manage_stock?: boolean
          on_sale?: boolean
          position?: number
          price?: number | null
          product_id?: string | null
          regular_price?: number | null
          sale_price?: number | null
          sku?: string | null
          status?: string
          stock_quantity?: number | null
          stock_status?: string | null
          updated_at?: string
          woo_product_id?: number
          woo_variation_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_variations_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_variations_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "v_storefront_products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          age_group: string | null
          attribute_sources: Json
          audience_gender: string | null
          backorders: string | null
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
          manage_stock: boolean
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
          stock_quantity: number | null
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
          backorders?: string | null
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
          manage_stock?: boolean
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
          stock_quantity?: number | null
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
          backorders?: string | null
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
          manage_stock?: boolean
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
          stock_quantity?: number | null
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
      products_archive_20260505: {
        Row: {
          age_group: string | null
          attribute_sources: Json | null
          audience_gender: string | null
          balloon_type: string | null
          best_seller: boolean | null
          brand: string | null
          catalog_visibility: string | null
          category_ids: number[] | null
          category_names: string[] | null
          category_paths: string[] | null
          category_slugs: string[] | null
          character_name: string[] | null
          color_exact: string[] | null
          color_family: string[] | null
          created_at: string | null
          date_created: string | null
          date_modified: string | null
          decade: string | null
          delivery_available: boolean | null
          derived_category_slugs: string[] | null
          dietary: string[] | null
          featured: boolean | null
          finish: string | null
          flavor: string[] | null
          full_payload: Json | null
          holiday: string[] | null
          id: string | null
          indoor_outdoor: string | null
          inflation_type: string | null
          license: string[] | null
          local_pickup_available: boolean | null
          main_image_alt: string | null
          main_image_url: string | null
          material: string[] | null
          name: string | null
          needs_category_review: boolean | null
          occasion: string[] | null
          on_sale: boolean | null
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
          size_norm: string[] | null
          sku: string | null
          slug: string | null
          status: string | null
          stock_status: string | null
          tags_norm: string[] | null
          theme: string[] | null
          total_sales: number | null
          updated_at: string | null
          variation_sizes: string[] | null
          woo_id: number | null
        }
        Insert: {
          age_group?: string | null
          attribute_sources?: Json | null
          audience_gender?: string | null
          balloon_type?: string | null
          best_seller?: boolean | null
          brand?: string | null
          catalog_visibility?: string | null
          category_ids?: number[] | null
          category_names?: string[] | null
          category_paths?: string[] | null
          category_slugs?: string[] | null
          character_name?: string[] | null
          color_exact?: string[] | null
          color_family?: string[] | null
          created_at?: string | null
          date_created?: string | null
          date_modified?: string | null
          decade?: string | null
          delivery_available?: boolean | null
          derived_category_slugs?: string[] | null
          dietary?: string[] | null
          featured?: boolean | null
          finish?: string | null
          flavor?: string[] | null
          full_payload?: Json | null
          holiday?: string[] | null
          id?: string | null
          indoor_outdoor?: string | null
          inflation_type?: string | null
          license?: string[] | null
          local_pickup_available?: boolean | null
          main_image_alt?: string | null
          main_image_url?: string | null
          material?: string[] | null
          name?: string | null
          needs_category_review?: boolean | null
          occasion?: string[] | null
          on_sale?: boolean | null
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
          size_norm?: string[] | null
          sku?: string | null
          slug?: string | null
          status?: string | null
          stock_status?: string | null
          tags_norm?: string[] | null
          theme?: string[] | null
          total_sales?: number | null
          updated_at?: string | null
          variation_sizes?: string[] | null
          woo_id?: number | null
        }
        Update: {
          age_group?: string | null
          attribute_sources?: Json | null
          audience_gender?: string | null
          balloon_type?: string | null
          best_seller?: boolean | null
          brand?: string | null
          catalog_visibility?: string | null
          category_ids?: number[] | null
          category_names?: string[] | null
          category_paths?: string[] | null
          category_slugs?: string[] | null
          character_name?: string[] | null
          color_exact?: string[] | null
          color_family?: string[] | null
          created_at?: string | null
          date_created?: string | null
          date_modified?: string | null
          decade?: string | null
          delivery_available?: boolean | null
          derived_category_slugs?: string[] | null
          dietary?: string[] | null
          featured?: boolean | null
          finish?: string | null
          flavor?: string[] | null
          full_payload?: Json | null
          holiday?: string[] | null
          id?: string | null
          indoor_outdoor?: string | null
          inflation_type?: string | null
          license?: string[] | null
          local_pickup_available?: boolean | null
          main_image_alt?: string | null
          main_image_url?: string | null
          material?: string[] | null
          name?: string | null
          needs_category_review?: boolean | null
          occasion?: string[] | null
          on_sale?: boolean | null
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
          size_norm?: string[] | null
          sku?: string | null
          slug?: string | null
          status?: string | null
          stock_status?: string | null
          tags_norm?: string[] | null
          theme?: string[] | null
          total_sales?: number | null
          updated_at?: string | null
          variation_sizes?: string[] | null
          woo_id?: number | null
        }
        Relationships: []
      }
      products_clean: {
        Row: {
          clean_audience: string | null
          clean_availability_status: string | null
          clean_balloon_size: string | null
          clean_balloon_type: string | null
          clean_brand: string | null
          clean_category_path: string | null
          clean_character: string | null
          clean_color_family: string | null
          clean_color_secondary: string[] | null
          clean_delivery_eligible: boolean | null
          clean_holiday: string | null
          clean_inflation_eligible: boolean | null
          clean_material: string | null
          clean_occasion: string | null
          clean_pack_size: string | null
          clean_pickup_eligible: boolean | null
          clean_price_range: string | null
          clean_primary_category: string | null
          clean_product_type: string | null
          clean_search_keywords: string | null
          clean_secondary_categories: string[] | null
          clean_shape: string | null
          clean_shipping_eligible: boolean | null
          clean_size: string | null
          clean_sport: string | null
          clean_subcategory: string | null
          clean_team: string | null
          clean_theme: string | null
          clean_title: string | null
          confidence_score: number | null
          created_at: string | null
          hidden_from_filters: boolean | null
          is_approved: boolean | null
          last_cleaned_at: string | null
          needs_review: boolean | null
          raw_name: string | null
          review_reason: string | null
          sku: string | null
          updated_at: string | null
          woo_product_id: number
        }
        Insert: {
          clean_audience?: string | null
          clean_availability_status?: string | null
          clean_balloon_size?: string | null
          clean_balloon_type?: string | null
          clean_brand?: string | null
          clean_category_path?: string | null
          clean_character?: string | null
          clean_color_family?: string | null
          clean_color_secondary?: string[] | null
          clean_delivery_eligible?: boolean | null
          clean_holiday?: string | null
          clean_inflation_eligible?: boolean | null
          clean_material?: string | null
          clean_occasion?: string | null
          clean_pack_size?: string | null
          clean_pickup_eligible?: boolean | null
          clean_price_range?: string | null
          clean_primary_category?: string | null
          clean_product_type?: string | null
          clean_search_keywords?: string | null
          clean_secondary_categories?: string[] | null
          clean_shape?: string | null
          clean_shipping_eligible?: boolean | null
          clean_size?: string | null
          clean_sport?: string | null
          clean_subcategory?: string | null
          clean_team?: string | null
          clean_theme?: string | null
          clean_title?: string | null
          confidence_score?: number | null
          created_at?: string | null
          hidden_from_filters?: boolean | null
          is_approved?: boolean | null
          last_cleaned_at?: string | null
          needs_review?: boolean | null
          raw_name?: string | null
          review_reason?: string | null
          sku?: string | null
          updated_at?: string | null
          woo_product_id: number
        }
        Update: {
          clean_audience?: string | null
          clean_availability_status?: string | null
          clean_balloon_size?: string | null
          clean_balloon_type?: string | null
          clean_brand?: string | null
          clean_category_path?: string | null
          clean_character?: string | null
          clean_color_family?: string | null
          clean_color_secondary?: string[] | null
          clean_delivery_eligible?: boolean | null
          clean_holiday?: string | null
          clean_inflation_eligible?: boolean | null
          clean_material?: string | null
          clean_occasion?: string | null
          clean_pack_size?: string | null
          clean_pickup_eligible?: boolean | null
          clean_price_range?: string | null
          clean_primary_category?: string | null
          clean_product_type?: string | null
          clean_search_keywords?: string | null
          clean_secondary_categories?: string[] | null
          clean_shape?: string | null
          clean_shipping_eligible?: boolean | null
          clean_size?: string | null
          clean_sport?: string | null
          clean_subcategory?: string | null
          clean_team?: string | null
          clean_theme?: string | null
          clean_title?: string | null
          confidence_score?: number | null
          created_at?: string | null
          hidden_from_filters?: boolean | null
          is_approved?: boolean | null
          last_cleaned_at?: string | null
          needs_review?: boolean | null
          raw_name?: string | null
          review_reason?: string | null
          sku?: string | null
          updated_at?: string | null
          woo_product_id?: number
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
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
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
      sync_jobs_archive_20260505: {
        Row: {
          categories_synced: number | null
          error: string | null
          id: string | null
          kind: string | null
          last_synced_page: number | null
          per_page: number | null
          products_synced: number | null
          started_at: string | null
          status: string | null
          total_pages: number | null
          updated_at: string | null
        }
        Insert: {
          categories_synced?: number | null
          error?: string | null
          id?: string | null
          kind?: string | null
          last_synced_page?: number | null
          per_page?: number | null
          products_synced?: number | null
          started_at?: string | null
          status?: string | null
          total_pages?: number | null
          updated_at?: string | null
        }
        Update: {
          categories_synced?: number | null
          error?: string | null
          id?: string | null
          kind?: string | null
          last_synced_page?: number | null
          per_page?: number | null
          products_synced?: number | null
          started_at?: string | null
          status?: string | null
          total_pages?: number | null
          updated_at?: string | null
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
      sync_runs_archive_20260505: {
        Row: {
          categories_synced: number | null
          duration_ms: number | null
          error_message: string | null
          finished_at: string | null
          id: string | null
          kind: string | null
          products_synced: number | null
          started_at: string | null
          status: string | null
          triggered_by: string | null
        }
        Insert: {
          categories_synced?: number | null
          duration_ms?: number | null
          error_message?: string | null
          finished_at?: string | null
          id?: string | null
          kind?: string | null
          products_synced?: number | null
          started_at?: string | null
          status?: string | null
          triggered_by?: string | null
        }
        Update: {
          categories_synced?: number | null
          duration_ms?: number | null
          error_message?: string | null
          finished_at?: string | null
          id?: string | null
          kind?: string | null
          products_synced?: number | null
          started_at?: string | null
          status?: string | null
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
      sync_state_archive_20260505: {
        Row: {
          failed_pages: number[] | null
          id: number | null
          last_error: string | null
          last_error_page: number | null
          last_run_at: string | null
          last_success_at: string | null
          next_page: number | null
          per_page: number | null
          phase: string | null
          total_pages: number | null
          updated_at: string | null
        }
        Insert: {
          failed_pages?: number[] | null
          id?: number | null
          last_error?: string | null
          last_error_page?: number | null
          last_run_at?: string | null
          last_success_at?: string | null
          next_page?: number | null
          per_page?: number | null
          phase?: string | null
          total_pages?: number | null
          updated_at?: string | null
        }
        Update: {
          failed_pages?: number[] | null
          id?: number | null
          last_error?: string | null
          last_error_page?: number | null
          last_run_at?: string | null
          last_success_at?: string | null
          next_page?: number | null
          per_page?: number | null
          phase?: string | null
          total_pages?: number | null
          updated_at?: string | null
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
      value_approvals_archive_20260505: {
        Row: {
          approved: boolean | null
          approved_at: string | null
          approved_by: string | null
          confidence: number | null
          created_at: string | null
          id: string | null
          kind: string | null
          normalized_value: string | null
          raw_value: string | null
          reason: string | null
          reviewed: boolean | null
          source: string | null
          updated_at: string | null
        }
        Insert: {
          approved?: boolean | null
          approved_at?: string | null
          approved_by?: string | null
          confidence?: number | null
          created_at?: string | null
          id?: string | null
          kind?: string | null
          normalized_value?: string | null
          raw_value?: string | null
          reason?: string | null
          reviewed?: boolean | null
          source?: string | null
          updated_at?: string | null
        }
        Update: {
          approved?: boolean | null
          approved_at?: string | null
          approved_by?: string | null
          confidence?: number | null
          created_at?: string | null
          id?: string | null
          kind?: string | null
          normalized_value?: string | null
          raw_value?: string | null
          reason?: string | null
          reviewed?: boolean | null
          source?: string | null
          updated_at?: string | null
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
      virtual_product_groups_archive_20260505: {
        Row: {
          approved: boolean | null
          base_name: string | null
          confidence: number | null
          created_at: string | null
          display_name: string | null
          effective_category_slugs: string[] | null
          grouping_type: string | null
          id: string | null
          image_url: string | null
          primary_category_slugs: string[] | null
          product_type: string | null
          reasons: Json | null
          reviewed: boolean | null
          shared_attributes: Json | null
          slug: string | null
          status: string | null
          updated_at: string | null
          warnings: Json | null
        }
        Insert: {
          approved?: boolean | null
          base_name?: string | null
          confidence?: number | null
          created_at?: string | null
          display_name?: string | null
          effective_category_slugs?: string[] | null
          grouping_type?: string | null
          id?: string | null
          image_url?: string | null
          primary_category_slugs?: string[] | null
          product_type?: string | null
          reasons?: Json | null
          reviewed?: boolean | null
          shared_attributes?: Json | null
          slug?: string | null
          status?: string | null
          updated_at?: string | null
          warnings?: Json | null
        }
        Update: {
          approved?: boolean | null
          base_name?: string | null
          confidence?: number | null
          created_at?: string | null
          display_name?: string | null
          effective_category_slugs?: string[] | null
          grouping_type?: string | null
          id?: string | null
          image_url?: string | null
          primary_category_slugs?: string[] | null
          product_type?: string | null
          reasons?: Json | null
          reviewed?: boolean | null
          shared_attributes?: Json | null
          slug?: string | null
          status?: string | null
          updated_at?: string | null
          warnings?: Json | null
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
      virtual_product_options_archive_20260505: {
        Row: {
          created_at: string | null
          id: string | null
          image_url: string | null
          normalized_color_exact: string | null
          normalized_color_family: string | null
          normalized_size: string | null
          option_label: string | null
          option_type: string | null
          position: number | null
          price: number | null
          sale_price: number | null
          sku: string | null
          source_product_title: string | null
          source_type: string | null
          stock_quantity: number | null
          stock_status: string | null
          updated_at: string | null
          virtual_group_id: string | null
          woo_product_id: number | null
          woo_variation_id: number | null
        }
        Insert: {
          created_at?: string | null
          id?: string | null
          image_url?: string | null
          normalized_color_exact?: string | null
          normalized_color_family?: string | null
          normalized_size?: string | null
          option_label?: string | null
          option_type?: string | null
          position?: number | null
          price?: number | null
          sale_price?: number | null
          sku?: string | null
          source_product_title?: string | null
          source_type?: string | null
          stock_quantity?: number | null
          stock_status?: string | null
          updated_at?: string | null
          virtual_group_id?: string | null
          woo_product_id?: number | null
          woo_variation_id?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          image_url?: string | null
          normalized_color_exact?: string | null
          normalized_color_family?: string | null
          normalized_size?: string | null
          option_label?: string | null
          option_type?: string | null
          position?: number | null
          price?: number | null
          sale_price?: number | null
          sku?: string | null
          source_product_title?: string | null
          source_type?: string | null
          stock_quantity?: number | null
          stock_status?: string | null
          updated_at?: string | null
          virtual_group_id?: string | null
          woo_product_id?: number | null
          woo_variation_id?: number | null
        }
        Relationships: []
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
      woo_categories_archive_20260505: {
        Row: {
          ancestor_ids: number[] | null
          ancestor_names: string[] | null
          ancestor_slugs: string[] | null
          created_at: string | null
          depth: number | null
          descendant_product_count: number | null
          description: string | null
          id: number | null
          image_url: string | null
          menu_order: number | null
          name: string | null
          parent_id: number | null
          product_count: number | null
          slug: string | null
          updated_at: string | null
        }
        Insert: {
          ancestor_ids?: number[] | null
          ancestor_names?: string[] | null
          ancestor_slugs?: string[] | null
          created_at?: string | null
          depth?: number | null
          descendant_product_count?: number | null
          description?: string | null
          id?: number | null
          image_url?: string | null
          menu_order?: number | null
          name?: string | null
          parent_id?: number | null
          product_count?: number | null
          slug?: string | null
          updated_at?: string | null
        }
        Update: {
          ancestor_ids?: number[] | null
          ancestor_names?: string[] | null
          ancestor_slugs?: string[] | null
          created_at?: string | null
          depth?: number | null
          descendant_product_count?: number | null
          description?: string | null
          id?: number | null
          image_url?: string | null
          menu_order?: number | null
          name?: string | null
          parent_id?: number | null
          product_count?: number | null
          slug?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      delivery_booking_slots: {
        Row: {
          delivery_date: string | null
          window_end: string | null
          window_start: string | null
        }
        Insert: {
          delivery_date?: string | null
          window_end?: string | null
          window_start?: string | null
        }
        Update: {
          delivery_date?: string | null
          window_end?: string | null
          window_start?: string | null
        }
        Relationships: []
      }
      v_storefront_products: {
        Row: {
          age_group: string | null
          attribute_sources: Json | null
          audience_gender: string | null
          backorders: string | null
          balloon_type: string | null
          best_seller: boolean | null
          brand: string | null
          catalog_visibility: string | null
          category_ids: number[] | null
          category_names: string[] | null
          category_paths: string[] | null
          category_slugs: string[] | null
          character_name: string[] | null
          clean_audience: string | null
          clean_availability_status: string | null
          clean_balloon_size: string | null
          clean_balloon_type: string | null
          clean_brand: string | null
          clean_category_path: string | null
          clean_character: string | null
          clean_color_family: string | null
          clean_color_secondary: string[] | null
          clean_delivery_eligible: boolean | null
          clean_holiday: string | null
          clean_inflation_eligible: boolean | null
          clean_material: string | null
          clean_occasion: string | null
          clean_pack_size: string | null
          clean_pickup_eligible: boolean | null
          clean_price_range: string | null
          clean_primary_category: string | null
          clean_product_type: string | null
          clean_search_keywords: string | null
          clean_shipping_eligible: boolean | null
          clean_size: string | null
          clean_subcategory: string | null
          clean_theme: string | null
          color_exact: string[] | null
          color_family: string[] | null
          confidence_score: number | null
          created_at: string | null
          date_created: string | null
          date_modified: string | null
          decade: string | null
          delivery_available: boolean | null
          derived_category_slugs: string[] | null
          dietary: string[] | null
          featured: boolean | null
          finish: string | null
          flavor: string[] | null
          full_payload: Json | null
          hidden_from_filters: boolean | null
          holiday: string[] | null
          id: string | null
          indoor_outdoor: string | null
          inflation_type: string | null
          is_approved: boolean | null
          license: string[] | null
          local_pickup_available: boolean | null
          main_image_alt: string | null
          main_image_url: string | null
          manage_stock: boolean | null
          material: string[] | null
          name: string | null
          needs_category_review: boolean | null
          needs_review: boolean | null
          occasion: string[] | null
          on_sale: boolean | null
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
          size_norm: string[] | null
          sku: string | null
          slug: string | null
          status: string | null
          stock_quantity: number | null
          stock_status: string | null
          tags_norm: string[] | null
          theme: string[] | null
          total_sales: number | null
          updated_at: string | null
          variation_sizes: string[] | null
          woo_id: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      apply_product_overrides: { Args: { _woo_id: number }; Returns: undefined }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: { Args: never; Returns: undefined }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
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
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      normalize_to_taxonomy: {
        Args: { _group: string; _raw: string }
        Returns: string
      }
      prune_orphan_products: {
        Args: { _live_woo_ids: number[] }
        Returns: {
          deleted_count: number
        }[]
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      recompute_category_counts: { Args: never; Returns: undefined }
      refresh_category_coverage: { Args: never; Returns: number }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      suggest_products_for_category: {
        Args: { _category_id: number; _limit?: number }
        Returns: {
          matched_terms: string[]
          name: string
          score: number
          woo_product_id: number
        }[]
      }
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
