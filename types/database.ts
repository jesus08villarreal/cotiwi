export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      brand_settings: {
        Row: {
          user_id: string
          business_name: string
          logo_path: string | null
          primary_color: string
          default_tax_rate: number
          currency: string
          quote_template: string
          onboarding_completed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          business_name?: string
          logo_path?: string | null
          primary_color?: string
          default_tax_rate?: number
          currency?: string
          quote_template?: string
          onboarding_completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          business_name?: string
          logo_path?: string | null
          primary_color?: string
          default_tax_rate?: number
          currency?: string
          quote_template?: string
          onboarding_completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      quote_counters: {
        Row: {
          user_id: string
          last_number: number
        }
        Insert: {
          user_id: string
          last_number?: number
        }
        Update: {
          user_id?: string
          last_number?: number
        }
        Relationships: []
      }
      quotes: {
        Row: {
          id: string
          user_id: string
          number: string
          status: string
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
          number: string
          status?: string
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
          number?: string
          status?: string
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      next_quote_number: {
        Args: { p_user_id: string }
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
