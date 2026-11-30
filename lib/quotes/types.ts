export type QuoteStatus = "draft" | "final" | "archived"
export type DiscountType = "none" | "percent" | "amount"
export type PaymentStatus = "unpaid" | "paid" | "waived"
export type QuoteTemplateId = "classic" | "minimal" | "bold" | "editorial"

export type Quote = {
  id: string
  user_id: string
  company_id: string
  number: string
  status: QuoteStatus
  client_id: string | null
  client_name: string
  client_email: string
  client_company: string | null
  notes: string | null
  valid_until: string | null
  tax_rate: number
  discount_type: DiscountType
  discount_value: number
  subtotal: number
  discount_amount: number
  tax_amount: number
  total: number
  ai_brief: string | null
  stripe_checkout_session_id: string | null
  stripe_payment_intent_id: string | null
  payment_status: PaymentStatus
  created_at: string
  updated_at: string
}

export type QuoteItem = {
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

export type BrandSettings = {
  company_id: string
  user_id: string
  business_name: string
  logo_path: string | null
  primary_color: string
  default_tax_rate: number
  currency: string
  quote_template: QuoteTemplateId
  created_at: string
  updated_at: string
}

export type Company = {
  id: string
  user_id: string
  name: string
  created_at: string
  updated_at: string
}

export type Profile = {
  id: string
  email: string
  full_name: string | null
  active_company_id: string | null
  onboarding_completed_at: string | null
  terms_accepted_at: string | null
  created_at: string
  updated_at: string
}

export type QuoteTotals = {
  subtotal: number
  discount_amount: number
  tax_amount: number
  total: number
}

export type SuggestedItemSource = "catalog" | "new"

export type SuggestedItem = {
  concept: string
  description: string
  quantity: number
  unit_price: number
  source: SuggestedItemSource
  product_id: string | null
  create_in_catalog: boolean
}
