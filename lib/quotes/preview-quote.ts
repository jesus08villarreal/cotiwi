import { addDays, format } from "date-fns"
import { calculateTotals, lineTotal } from "@/lib/quotes/calculations"
import { DEMO_CLIENT, DEMO_ITEMS, DEFAULT_QUOTE_NOTES } from "@/lib/onboarding"
import type { Quote, QuoteItem, QuoteStatus } from "@/lib/quotes/types"

export function buildDemoPreview(input?: {
  status?: QuoteStatus
  clientName?: string
  clientEmail?: string
  clientCompany?: string
  taxRate?: number
}): { quote: Quote; items: QuoteItem[] } {
  const taxRate = input?.taxRate ?? 16
  const priced = DEMO_ITEMS.map((item, index) => ({
    id: `preview-${index}`,
    quote_id: "preview",
    position: index,
    concept: item.concept,
    description: item.description,
    quantity: item.quantity,
    unit_price: item.unit_price,
    line_total: lineTotal(item.quantity, item.unit_price),
    created_at: "",
    updated_at: "",
  }))
  const totals = calculateTotals(priced, "none", 0, taxRate)

  const quote: Quote = {
    id: "preview",
    user_id: "preview",
    company_id: "preview",
    number: "Q-0001",
    status: input?.status ?? "draft",
    client_id: null,
    client_name: input?.clientName ?? DEMO_CLIENT.name,
    client_email: input?.clientEmail ?? DEMO_CLIENT.email,
    client_company: input?.clientCompany ?? DEMO_CLIENT.company,
    notes: DEFAULT_QUOTE_NOTES,
    valid_until: format(addDays(new Date(), 30), "yyyy-MM-dd"),
    tax_rate: taxRate,
    discount_type: "none",
    discount_value: 0,
    ...totals,
    ai_brief: null,
    stripe_checkout_session_id: null,
    stripe_payment_intent_id: null,
    payment_status: "unpaid",
    created_at: "",
    updated_at: "",
  }

  return { quote, items: priced }
}
