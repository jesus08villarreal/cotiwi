import { addDays, format } from "date-fns"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/types/database"
import { nextQuoteNumber } from "@/lib/quotes/numbering"
import { mapQuote } from "@/lib/quotes/duplicate"
import { DEFAULT_QUOTE_NOTES } from "@/lib/onboarding"
import { getActiveCompanyId, getBrandForCompany } from "@/lib/companies"
import type { Quote } from "@/lib/quotes/types"

export async function createDraftQuote(
  supabase: SupabaseClient<Database>,
  userId: string,
  companyId?: string
): Promise<Quote> {
  const activeId = companyId ?? (await getActiveCompanyId(supabase, userId))
  if (!activeId) throw new Error("Crea un negocio antes de cotizar")

  const [brand, number] = await Promise.all([
    getBrandForCompany(supabase, activeId),
    nextQuoteNumber(supabase, activeId),
  ])

  const taxRate = Number(brand?.default_tax_rate ?? 16)
  const validUntil = format(addDays(new Date(), 30), "yyyy-MM-dd")

  const { data: quote, error } = await supabase
    .from("quotes")
    .insert({
      user_id: userId,
      company_id: activeId,
      number,
      status: "draft",
      tax_rate: Number.isFinite(taxRate) ? taxRate : 16,
      valid_until: validUntil,
      notes: DEFAULT_QUOTE_NOTES,
    })
    .select()
    .single()

  if (error || !quote) {
    throw new Error(error?.message ?? "No se pudo crear la cotización")
  }

  const { error: itemError } = await supabase.from("quote_items").insert({
    quote_id: quote.id,
    position: 0,
    concept: "",
    quantity: 1,
    unit_price: 0,
    line_total: 0,
  })

  if (itemError) {
    await supabase.from("quotes").delete().eq("id", quote.id)
    throw new Error(itemError.message)
  }

  return mapQuote(quote)
}
