export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          active_company_id: string | null
          onboarding_completed_at: string | null
          terms_accepted_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          active_company_id?: string | null
          onboarding_completed_at?: string | null
          terms_accepted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          active_company_id?: string | null
          onboarding_completed_at?: string | null
          terms_accepted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      companies: {
        Row: {
          id: string
          user_id: string
          name: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      brand_settings: {
        Row: {
          company_id: string
          user_id: string
          business_name: string
          logo_path: string | null
          primary_color: string
          default_tax_rate: number
          currency: string
          quote_template: string
          created_at: string
          updated_at: string
        }
        Insert: {
          company_id: string
          user_id: string
          business_name?: string
          logo_path?: string | null
          primary_color?: string
          default_tax_rate?: number
          currency?: string
          quote_template?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          user_id?: string
          business_name?: string
          logo_path?: string | null
          primary_color?: string
          default_tax_rate?: number
          currency?: string
          quote_template?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      quote_counters: {
        Row: {
          company_id: string
          last_number: number
        }
        Insert: {
          company_id: string
          last_number?: number
        }
        Update: {
          company_id?: string
          last_number?: number
        }
        Relationships: []
      }
      quotes: {
        Row: {
          id: string
          user_id: string
          company_id: string
          number: string
          status: string
          client_id: string | null
          client_name: string
          client_email: string
          client_company: string | null
          notes: string | null
          valid_until: string | null
          tax_rate: number
          discount_type: string
          discount_value: number
          subtotal: number
          discount_amount: number
          tax_amount: number
          total: number
          ai_brief: string | null
          stripe_checkout_session_id: string | null
          stripe_payment_intent_id: string | null
          payment_status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          company_id: string
          number: string
          status?: string
          client_id?: string | null
          client_name?: string
          client_email?: string
          client_company?: string | null
          notes?: string | null
          valid_until?: string | null
          tax_rate?: number
          discount_type?: string
          discount_value?: number
          subtotal?: number
          discount_amount?: number
          tax_amount?: number
          total?: number
          ai_brief?: string | null
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          payment_status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          company_id?: string
          number?: string
          status?: string
          client_id?: string | null
          client_name?: string
          client_email?: string
          client_company?: string | null
          notes?: string | null
          valid_until?: string | null
          tax_rate?: number
          discount_type?: string
          discount_value?: number
          subtotal?: number
          discount_amount?: number
          tax_amount?: number
          total?: number
          ai_brief?: string | null
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          payment_status?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      quote_items: {
        Row: {
          id: string
          quote_id: string
          position: number
          concept: string
          description: string | null
          quantity: number
          unit_price: number
          line_total: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          quote_id: string
          position?: number
          concept?: string
          description?: string | null
          quantity?: number
          unit_price?: number
          line_total?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          quote_id?: string
          position?: number
          concept?: string
          description?: string | null
          quantity?: number
          unit_price?: number
          line_total?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          id: string
          company_id: string
          user_id: string
          name: string
          company_name: string | null
          email: string | null
          phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          user_id: string
          name: string
          company_name?: string | null
          email?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          user_id?: string
          name?: string
          company_name?: string | null
          email?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          id: string
          company_id: string
          user_id: string
          name: string
          description: string | null
          unit_price: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          user_id: string
          name: string
          description?: string | null
          unit_price?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          user_id?: string
          name?: string
          description?: string | null
          unit_price?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      next_quote_number: {
        Args: { p_company_id: string }
        Returns: string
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
