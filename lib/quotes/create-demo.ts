import { addDays, format } from "date-fns"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/types/database"
import { calculateTotals, lineTotal } from "@/lib/quotes/calculations"
import { nextQuoteNumber } from "@/lib/quotes/numbering"
import { mapQuote, mapQuoteItem } from "@/lib/quotes/duplicate"
import { DEFAULT_AI_BRIEF, DEFAULT_QUOTE_NOTES, DEMO_ITEMS } from "@/lib/onboarding"
import type { Quote, QuoteItem, QuoteStatus } from "@/lib/quotes/types"

export type DemoClient = {
  name: string
  email: string
  company: string
}

export async function createDemoQuote(
  supabase: SupabaseClient<Database>,
  userId: string,
  client: DemoClient,
  companyId: string,
  status: QuoteStatus = "draft"
): Promise<{ quote: Quote; items: QuoteItem[] }> {
  const [{ data: brand, error: brandError }, number] = await Promise.all([
    supabase
      .from("brand_settings")
      .select("default_tax_rate")
      .eq("company_id", companyId)
      .maybeSingle(),
    nextQuoteNumber(supabase, companyId),
  ])

  if (brandError) throw new Error(brandError.message)

  const taxRate = Number(brand?.default_tax_rate ?? 16)
  const safeTax = Number.isFinite(taxRate) ? taxRate : 16
  const validUntil = format(addDays(new Date(), 30), "yyyy-MM-dd")
  const priced = DEMO_ITEMS.map((item) => ({
    ...item,
    line_total: lineTotal(item.quantity, item.unit_price),
  }))
  const totals = calculateTotals(priced, "none", 0, safeTax)

  const { data: quoteRow, error } = await supabase
    .from("quotes")
    .insert({
      user_id: userId,
      company_id: companyId,
      number,
      status,
      client_name: client.name.trim(),
      client_email: client.email.trim(),
      client_company: client.company.trim() || null,
      notes: DEFAULT_QUOTE_NOTES,
      valid_until: validUntil,
      tax_rate: safeTax,
      ai_brief: DEFAULT_AI_BRIEF,
      subtotal: totals.subtotal,
      discount_amount: totals.discount_amount,
      tax_amount: totals.tax_amount,
      total: totals.total,
    })
    .select()
    .single()

  if (error || !quoteRow) {
    throw new Error(error?.message ?? "No se pudo crear la cotización de ejemplo")
  }

  const payload = priced.map((item, index) => ({
    quote_id: quoteRow.id,
    position: index,
    concept: item.concept,
    description: item.description,
    quantity: item.quantity,
    unit_price: item.unit_price,
    line_total: item.line_total,
  }))

  const { data: itemRows, error: itemsError } = await supabase
    .from("quote_items")
    .insert(payload)
    .select()

  if (itemsError || !itemRows) {
    await supabase.from("quotes").delete().eq("id", quoteRow.id)
    throw new Error(itemsError?.message ?? "No se pudieron crear los ítems de ejemplo")
  }

  return {
    quote: mapQuote(quoteRow),
    items: itemRows.map(mapQuoteItem),
  }
}
