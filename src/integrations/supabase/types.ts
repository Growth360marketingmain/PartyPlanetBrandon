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
        ComputedFields: never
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
          config: NonNullable<Json>
          created_at: string
          enabled: boolean
          field_key: string
          field_type: string
          help_text: string | null
          id: string
          label: string
          options: NonNullable<Json>
          position: number
          required: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          enabled?: boolean
          field_key: string
          field_type?: string
          help_text?: string | null
          id?: string
          label: string
          options?: NonNullable<Json>
          position?: number
          required?: boolean
          updated_at?: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          enabled?: boolean
          field_key?: string
          field_type?: string
          help_text?: string | null
          id?: string
          label?: string
          options?: NonNullable<Json>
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
          reviews: NonNullable<Json>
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
          what_you_get: NonNullable<Json>
          woo_product_id: number
        }
        ComputedFields: never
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
          reviews?: NonNullable<Json>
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
          what_you_get?: NonNullable<Json>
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
          reviews?: NonNullable<Json>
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
          what_you_get?: NonNullable<Json>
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
      category_filter_config: {
        Row: {
          applies_to_root: string | null
          category_path: string | null
          category_slug: string | null
          created_at: string
          display: string
          enabled: boolean
          facet_key: string
          facet_label: string
          id: string
          notes: string | null
          options: NonNullable<Json>
          position: number
          suppressed_facets: string[]
          updated_at: string
          woo_category_id: number | null
        }
        ComputedFields: never
        Insert: {
          applies_to_root?: string | null
          category_path?: string | null
          category_slug?: string | null
          created_at?: string
          display?: string
          enabled?: boolean
          facet_key: string
          facet_label: string
          id?: string
          notes?: string | null
          options?: NonNullable<Json>
          position?: number
          suppressed_facets?: string[]
          updated_at?: string
          woo_category_id?: number | null
        }
        Update: {
          applies_to_root?: string | null
          category_path?: string | null
          category_slug?: string | null
          created_at?: string
          display?: string
          enabled?: boolean
          facet_key?: string
          facet_label?: string
          id?: string
          notes?: string | null
          options?: NonNullable<Json>
          position?: number
          suppressed_facets?: string[]
          updated_at?: string
          woo_category_id?: number | null
        }
        Relationships: []
      }
      checkout_attempts: {
        Row: {
          attempt_key: string
          created_at: string
          response: NonNullable<Json>
          woo_order_id: number
        }
        ComputedFields: never
        Insert: {
          attempt_key: string
          created_at?: string
          response: NonNullable<Json>
          woo_order_id: number
        }
        Update: {
          attempt_key?: string
          created_at?: string
          response?: NonNullable<Json>
          woo_order_id?: number
        }
        Relationships: []
      }
      checkout_failure_log: {
        Row: {
          category: string
          created_at: string
          decline_code: string | null
          id: string
          message: string | null
          order_id: number | null
          payment_intent_id: string | null
          stripe_code: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          decline_code?: string | null
          id?: string
          message?: string | null
          order_id?: number | null
          payment_intent_id?: string | null
          stripe_code?: string | null
          user_agent?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          decline_code?: string | null
          id?: string
          message?: string | null
          order_id?: number | null
          payment_intent_id?: string | null
          stripe_code?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      checkout_policy_consents: {
        Row: {
          accepted_at: string
          agreement_text: string
          created_at: string
          customer_name: string | null
          email: string | null
          final_sale_items: NonNullable<Json>
          id: string
          order_reference: string | null
          policy_version: string
          user_agent: string | null
          woo_order_id: number | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          agreement_text: string
          created_at?: string
          customer_name?: string | null
          email?: string | null
          final_sale_items?: NonNullable<Json>
          id?: string
          order_reference?: string | null
          policy_version: string
          user_agent?: string | null
          woo_order_id?: number | null
        }
        Update: {
          accepted_at?: string
          agreement_text?: string
          created_at?: string
          customer_name?: string | null
          email?: string | null
          final_sale_items?: NonNullable<Json>
          id?: string
          order_reference?: string | null
          policy_version?: string
          user_agent?: string | null
          woo_order_id?: number | null
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          owner_error: string | null
          owner_notified: boolean
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          owner_error?: string | null
          owner_notified?: boolean
          phone?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          owner_error?: string | null
          owner_notified?: boolean
          phone?: string | null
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
          expires_at: string | null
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
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          delivery_date: string
          distance_miles?: number | null
          expires_at?: string | null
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
          expires_at?: string | null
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
      delivery_quote_cache: {
        Row: {
          address_key: string
          created_at: string
          distance_meters: number | null
          route_exists: boolean
        }
        ComputedFields: never
        Insert: {
          address_key: string
          created_at?: string
          distance_meters?: number | null
          route_exists: boolean
        }
        Update: {
          address_key?: string
          created_at?: string
          distance_meters?: number | null
          route_exists?: boolean
        }
        Relationships: []
      }
      edge_rate_limits: {
        Row: {
          bucket: string
          hits: number
          key_hash: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          hits?: number
          key_hash: string
          window_start: string
        }
        Update: {
          bucket?: string
          hits?: number
          key_hash?: string
          window_start?: string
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
        ComputedFields: never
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
        ComputedFields: never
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
      email_signups: {
        Row: {
          created_at: string
          email: string
          id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          source?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          source?: string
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
        ComputedFields: never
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
      filter_review_queue: {
        Row: {
          category_path: string | null
          confidence: number | null
          created_at: string
          filter_group: string | null
          id: string
          product_name: string | null
          reason: string | null
          resolved_at: string | null
          resolved_by: string | null
          sku: string | null
          status: string
          suggested_value: string | null
          updated_at: string
          woo_product_id: number
        }
        ComputedFields: never
        Insert: {
          category_path?: string | null
          confidence?: number | null
          created_at?: string
          filter_group?: string | null
          id?: string
          product_name?: string | null
          reason?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          sku?: string | null
          status?: string
          suggested_value?: string | null
          updated_at?: string
          woo_product_id: number
        }
        Update: {
          category_path?: string | null
          confidence?: number | null
          created_at?: string
          filter_group?: string | null
          id?: string
          product_name?: string | null
          reason?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          sku?: string | null
          status?: string
          suggested_value?: string | null
          updated_at?: string
          woo_product_id?: number
        }
        Relationships: []
      }
      filter_sync_errors: {
        Row: {
          created_at: string
          error: string | null
          id: string
          phase: string | null
          woo_product_id: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          id?: string
          phase?: string | null
          woo_product_id?: number | null
        }
        Update: {
          created_at?: string
          error?: string | null
          id?: string
          phase?: string | null
          woo_product_id?: number | null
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
          meta: NonNullable<Json>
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
        ComputedFields: never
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
          meta?: NonNullable<Json>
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
          meta?: NonNullable<Json>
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
      parity_checks: {
        Row: {
          created_at: string
          discrepancies: NonNullable<Json>
          elapsed_ms: number | null
          id: string
          ok: boolean
          run_at: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discrepancies?: NonNullable<Json>
          elapsed_ms?: number | null
          id?: string
          ok: boolean
          run_at?: string
          source: string
        }
        Update: {
          created_at?: string
          discrepancies?: NonNullable<Json>
          elapsed_ms?: number | null
          id?: string
          ok?: boolean
          run_at?: string
          source?: string
        }
        Relationships: []
      }
      payment_events_log: {
        Row: {
          amount_cents: number | null
          created_at: string
          event_type: string
          from_status: string | null
          id: string
          payment_intent_id: string | null
          reason: string | null
          source: string
          stripe_event_id: string | null
          to_status: string | null
          woo_order_id: number | null
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number | null
          created_at?: string
          event_type: string
          from_status?: string | null
          id?: string
          payment_intent_id?: string | null
          reason?: string | null
          source?: string
          stripe_event_id?: string | null
          to_status?: string | null
          woo_order_id?: number | null
        }
        Update: {
          amount_cents?: number | null
          created_at?: string
          event_type?: string
          from_status?: string | null
          id?: string
          payment_intent_id?: string | null
          reason?: string | null
          source?: string
          stripe_event_id?: string | null
          to_status?: string | null
          woo_order_id?: number | null
        }
        Relationships: []
      }
      product_description_job_state: {
        Row: {
          failed_total: number
          id: number
          last_error: string | null
          last_run_at: string | null
          lease_owner: string | null
          lease_until: string | null
          pause_reason: string | null
          paused: boolean
          processed_total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          failed_total?: number
          id?: number
          last_error?: string | null
          last_run_at?: string | null
          lease_owner?: string | null
          lease_until?: string | null
          pause_reason?: string | null
          paused?: boolean
          processed_total?: number
          updated_at?: string
        }
        Update: {
          failed_total?: number
          id?: number
          last_error?: string | null
          last_run_at?: string | null
          lease_owner?: string | null
          lease_until?: string | null
          pause_reason?: string | null
          paused?: boolean
          processed_total?: number
          updated_at?: string
        }
        Relationships: []
      }
      product_description_jobs: {
        Row: {
          attempts: number
          completed_at: string | null
          created_at: string
          error: string | null
          id: string
          locked_at: string | null
          priority: number
          product_id: string | null
          status: string
          updated_at: string
          woo_id: number
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          completed_at?: string | null
          created_at?: string
          error?: string | null
          id?: string
          locked_at?: string | null
          priority?: number
          product_id?: string | null
          status?: string
          updated_at?: string
          woo_id: number
        }
        Update: {
          attempts?: number
          completed_at?: string | null
          created_at?: string
          error?: string | null
          id?: string
          locked_at?: string | null
          priority?: number
          product_id?: string | null
          status?: string
          updated_at?: string
          woo_id?: number
        }
        Relationships: []
      }
      product_variations: {
        Row: {
          attributes: NonNullable<Json>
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
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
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
          attributes?: NonNullable<Json>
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
          ai_description: string | null
          ai_description_generated_at: string | null
          ai_description_version: string | null
          ai_meta_description: string | null
          attribute_sources: NonNullable<Json>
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
          products_search_text_value: unknown
        }
        ComputedFields: "products_search_text_value"
        Insert: {
          age_group?: string | null
          ai_description?: string | null
          ai_description_generated_at?: string | null
          ai_description_version?: string | null
          ai_meta_description?: string | null
          attribute_sources?: NonNullable<Json>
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
          ai_description?: string | null
          ai_description_generated_at?: string | null
          ai_description_version?: string | null
          ai_meta_description?: string | null
          attribute_sources?: NonNullable<Json>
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
        ComputedFields: never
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
        ComputedFields: never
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
      search_queries: {
        Row: {
          created_at: string
          id: string
          query: string
          results: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          query: string
          results?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          query?: string
          results?: number | null
        }
        Relationships: []
      }
      storefront_products: {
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
          hidden_from_filters: boolean | null
          holiday: string[] | null
          id: string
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
          refreshed_at: string | null
          regular_price: number | null
          reusable_disposable: string | null
          sale_price: number | null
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
        ComputedFields: never
        Insert: {
          age_group?: string | null
          attribute_sources?: Json | null
          audience_gender?: string | null
          backorders?: string | null
          balloon_type?: string | null
          best_seller?: boolean | null
          brand?: string | null
          catalog_visibility?: string | null
          category_ids?: number[] | null
          category_names?: string[] | null
          category_paths?: string[] | null
          category_slugs?: string[] | null
          character_name?: string[] | null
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
          clean_shipping_eligible?: boolean | null
          clean_size?: string | null
          clean_subcategory?: string | null
          clean_theme?: string | null
          color_exact?: string[] | null
          color_family?: string[] | null
          confidence_score?: number | null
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
          hidden_from_filters?: boolean | null
          holiday?: string[] | null
          id: string
          indoor_outdoor?: string | null
          inflation_type?: string | null
          is_approved?: boolean | null
          license?: string[] | null
          local_pickup_available?: boolean | null
          main_image_alt?: string | null
          main_image_url?: string | null
          manage_stock?: boolean | null
          material?: string[] | null
          name?: string | null
          needs_category_review?: boolean | null
          needs_review?: boolean | null
          occasion?: string[] | null
          on_sale?: boolean | null
          pack_count?: number | null
          placement?: string | null
          price?: number | null
          primary_category_id?: number | null
          primary_category_slug?: string | null
          product_type?: string | null
          product_type_norm?: string | null
          refreshed_at?: string | null
          regular_price?: number | null
          reusable_disposable?: string | null
          sale_price?: number | null
          season?: string | null
          shape?: string | null
          short_description?: string | null
          size_group?: string | null
          size_norm?: string[] | null
          sku?: string | null
          slug?: string | null
          status?: string | null
          stock_quantity?: number | null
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
          backorders?: string | null
          balloon_type?: string | null
          best_seller?: boolean | null
          brand?: string | null
          catalog_visibility?: string | null
          category_ids?: number[] | null
          category_names?: string[] | null
          category_paths?: string[] | null
          category_slugs?: string[] | null
          character_name?: string[] | null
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
          clean_shipping_eligible?: boolean | null
          clean_size?: string | null
          clean_subcategory?: string | null
          clean_theme?: string | null
          color_exact?: string[] | null
          color_family?: string[] | null
          confidence_score?: number | null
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
          hidden_from_filters?: boolean | null
          holiday?: string[] | null
          id?: string
          indoor_outdoor?: string | null
          inflation_type?: string | null
          is_approved?: boolean | null
          license?: string[] | null
          local_pickup_available?: boolean | null
          main_image_alt?: string | null
          main_image_url?: string | null
          manage_stock?: boolean | null
          material?: string[] | null
          name?: string | null
          needs_category_review?: boolean | null
          needs_review?: boolean | null
          occasion?: string[] | null
          on_sale?: boolean | null
          pack_count?: number | null
          placement?: string | null
          price?: number | null
          primary_category_id?: number | null
          primary_category_slug?: string | null
          product_type?: string | null
          product_type_norm?: string | null
          refreshed_at?: string | null
          regular_price?: number | null
          reusable_disposable?: string | null
          sale_price?: number | null
          season?: string | null
          shape?: string | null
          short_description?: string | null
          size_group?: string | null
          size_norm?: string[] | null
          sku?: string | null
          slug?: string | null
          status?: string | null
          stock_quantity?: number | null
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
      storefront_snapshot_state: {
        Row: {
          id: number
          refreshed_at: string
          row_count: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          refreshed_at?: string
          row_count?: number
        }
        Update: {
          id?: number
          refreshed_at?: string
          row_count?: number
        }
        Relationships: []
      }
      stripe_webhook_events: {
        Row: {
          id: string
          outcome: string | null
          payload_summary: Json | null
          processed_at: string | null
          received_at: string
          type: string
        }
        ComputedFields: never
        Insert: {
          id: string
          outcome?: string | null
          payload_summary?: Json | null
          processed_at?: string | null
          received_at?: string
          type: string
        }
        Update: {
          id?: string
          outcome?: string | null
          payload_summary?: Json | null
          processed_at?: string | null
          received_at?: string
          type?: string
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
        ComputedFields: never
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
        ComputedFields: never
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
        ComputedFields: never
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
          fingerprint_cycle_started_at: string | null
          fingerprint_dirty_last: number
          fingerprint_last_at: string | null
          fingerprint_page: number
          fingerprint_total_pages: number | null
          full_cycle_completed_at: string | null
          id: number
          last_error: string | null
          last_error_page: number | null
          last_modified_sync_at: string | null
          last_run_at: string | null
          last_success_at: string | null
          next_page: number
          per_page: number
          phase: string
          quarantined_pages: number[]
          total_pages: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          failed_pages?: number[]
          fingerprint_cycle_started_at?: string | null
          fingerprint_dirty_last?: number
          fingerprint_last_at?: string | null
          fingerprint_page?: number
          fingerprint_total_pages?: number | null
          full_cycle_completed_at?: string | null
          id?: number
          last_error?: string | null
          last_error_page?: number | null
          last_modified_sync_at?: string | null
          last_run_at?: string | null
          last_success_at?: string | null
          next_page?: number
          per_page?: number
          phase?: string
          quarantined_pages?: number[]
          total_pages?: number | null
          updated_at?: string
        }
        Update: {
          failed_pages?: number[]
          fingerprint_cycle_started_at?: string | null
          fingerprint_dirty_last?: number
          fingerprint_last_at?: string | null
          fingerprint_page?: number
          fingerprint_total_pages?: number | null
          full_cycle_completed_at?: string | null
          id?: number
          last_error?: string | null
          last_error_page?: number | null
          last_modified_sync_at?: string | null
          last_run_at?: string | null
          last_success_at?: string | null
          next_page?: number
          per_page?: number
          phase?: string
          quarantined_pages?: number[]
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
      welcome_offer_attempts: {
        Row: {
          created_at: string
          email: string | null
          id: string
          ip_hash: string
          outcome: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          ip_hash: string
          outcome: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          ip_hash?: string
          outcome?: string
        }
        Relationships: []
      }
      welcome_offer_claims: {
        Row: {
          code: string
          created_at: string
          email: string
          expires_at: string | null
          id: string
          ip_hash: string | null
          redeemed: boolean
          updated_at: string
          woo_coupon_id: number | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          email: string
          expires_at?: string | null
          id?: string
          ip_hash?: string | null
          redeemed?: boolean
          updated_at?: string
          woo_coupon_id?: number | null
        }
        Update: {
          code?: string
          created_at?: string
          email?: string
          expires_at?: string | null
          id?: string
          ip_hash?: string | null
          redeemed?: boolean
          updated_at?: string
          woo_coupon_id?: number | null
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
        ComputedFields: never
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
      woo_finalization_queue: {
        Row: {
          attempts: number
          completed_at: string | null
          created_at: string
          environment: string
          id: string
          last_error: string | null
          locked_at: string | null
          next_attempt_at: string
          order_id: number
          payment_intent_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          completed_at?: string | null
          created_at?: string
          environment: string
          id?: string
          last_error?: string | null
          locked_at?: string | null
          next_attempt_at?: string
          order_id: number
          payment_intent_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          completed_at?: string | null
          created_at?: string
          environment?: string
          id?: string
          last_error?: string | null
          locked_at?: string | null
          next_attempt_at?: string
          order_id?: number
          payment_intent_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      woo_parent_touch: {
        Row: {
          touched_at: string
          woo_id: number
        }
        ComputedFields: never
        Insert: {
          touched_at?: string
          woo_id: number
        }
        Update: {
          touched_at?: string
          woo_id?: number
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
        ComputedFields: never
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
      v_storefront_category_counts: {
        Row: {
          id: number | null
          name: string | null
          parent_id: number | null
          shop_descendant_count: number | null
          shop_direct_count: number | null
          slug: string | null
        }
        ComputedFields: never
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
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      build_search_tsquery: { Args: { q: string }; Returns: unknown }
      claim_parent_recompute: {
        Args: { _window_seconds?: number; _woo_id: number }
        Returns: boolean
      }
      consume_rate_limit: {
        Args: {
          _bucket: string
          _key_hash: string
          _limit: number
          _window_seconds: number
        }
        Returns: boolean
      }
      derive_facets_from_categories: {
        Args: Record<PropertyKey, never>
        Returns: {
          updated_rows: number
        }[]
      }
      derive_facets_from_text: {
        Args: Record<PropertyKey, never>
        Returns: {
          updated_rows: number
        }[]
      }
      enqueue_missing_product_descriptions: {
        Args: { _limit?: number }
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
      normalize_to_taxonomy: {
        Args: { _group: string; _raw: string }
        Returns: string
      }
      popular_searches: {
        Args: { days?: number; max_results?: number }
        Returns: {
          hits: number
          query: string
        }[]
      }
      products_search_text_value: {
        Args: {
          p: Omit<
            Database["public"]["Tables"]["products"]["Row"],
            Database["public"]["Tables"]["products"]["ComputedFields"]
          >
        }
        Returns: unknown
      }
      prune_orphan_products: {
        Args: { _live_woo_ids: number[] }
        Returns: {
          deleted_count: number
        }[]
      }
      recompute_category_counts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_storefront_products: {
        Args: { _woo_id?: number }
        Returns: number
      }
      search_product_ids: {
        Args: { max_results?: number; q: string }
        Returns: {
          id: string
          rank: number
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
