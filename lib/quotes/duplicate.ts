import { addDays, format } from "date-fns"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/types/database"
import { calculateTotals, lineTotal } from "@/lib/quotes/calculations"
import { nextQuoteNumber } from "@/lib/quotes/numbering"
import type { DiscountType, Quote, QuoteItem } from "@/lib/quotes/types"

function asNumber(value: string | number | null | undefined): number {
  const n = typeof value === "number" ? value : Number(value ?? 0)
  return Number.isFinite(n) ? n : 0
}

export async function duplicateQuote(
  supabase: SupabaseClient<Database>,
  quote: Quote,
  items: QuoteItem[],
  userId: string
): Promise<Quote> {
  const number = await nextQuoteNumber(supabase, quote.company_id)
  const validUntil = format(addDays(new Date(), 30), "yyyy-MM-dd")
  const discountType = quote.discount_type as DiscountType
  const totals = calculateTotals(
    items,
    discountType,
    asNumber(quote.discount_value),
    asNumber(quote.tax_rate)
  )

  const { data: inserted, error } = await supabase
    .from("quotes")
    .insert({
      user_id: userId,
      company_id: quote.company_id,
      number,
      status: "draft",
      client_id: quote.client_id,
      client_name: quote.client_name,
      client_email: quote.client_email,
      client_company: quote.client_company,
      notes: quote.notes,
      valid_until: validUntil,
      tax_rate: quote.tax_rate,
      discount_type: quote.discount_type,
      discount_value: quote.discount_value,
      subtotal: totals.subtotal,
      discount_amount: totals.discount_amount,
      tax_amount: totals.tax_amount,
      total: totals.total,
      ai_brief: quote.ai_brief,
      stripe_checkout_session_id: null,
      stripe_payment_intent_id: null,
      payment_status: "unpaid",
    })
    .select()
    .single()

  if (error || !inserted) {
    throw new Error(error?.message ?? "No se pudo duplicar la cotización")
  }

  if (items.length > 0) {
    const payload = items.map((item, index) => ({
      quote_id: inserted.id,
      position: item.position ?? index,
      concept: item.concept,
      description: item.description,
      quantity: item.quantity,
      unit_price: item.unit_price,
      line_total: lineTotal(asNumber(item.quantity), asNumber(item.unit_price)),
    }))

    const { error: itemsError } = await supabase.from("quote_items").insert(payload)
    if (itemsError) {
      await supabase.from("quotes").delete().eq("id", inserted.id)
      throw new Error(itemsError.message)
    }
  }

  return mapQuote(inserted)
}

export function mapQuote(row: Database["public"]["Tables"]["quotes"]["Row"]): Quote {
  return {
    ...row,
    client_id: row.client_id ?? null,
    tax_rate: asNumber(row.tax_rate),
    discount_value: asNumber(row.discount_value),
    subtotal: asNumber(row.subtotal),
    discount_amount: asNumber(row.discount_amount),
    tax_amount: asNumber(row.tax_amount),
    total: asNumber(row.total),
    status: row.status as Quote["status"],
    discount_type: row.discount_type as Quote["discount_type"],
    payment_status: row.payment_status as Quote["payment_status"],
  }
}

export function mapQuoteItem(
  row: Database["public"]["Tables"]["quote_items"]["Row"]
): QuoteItem {
  return {
    ...row,
    quantity: asNumber(row.quantity),
    unit_price: asNumber(row.unit_price),
    line_total: asNumber(row.line_total),
  }
}
