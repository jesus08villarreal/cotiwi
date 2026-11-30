import type { Quote, QuoteItem } from "@/lib/quotes/types"

export const QUOTE_FLOW_STEPS = ["client", "items", "pdf"] as const
export type QuoteFlowStep = (typeof QUOTE_FLOW_STEPS)[number]

export const QUOTE_FLOW_LABELS: Record<QuoteFlowStep, string> = {
  client: "Cliente",
  items: "Conceptos",
  pdf: "PDF",
}

export function hasClientName(name: string | null | undefined): boolean {
  return Boolean(name?.trim())
}

export function hasFlowItems(
  items: Pick<QuoteItem, "concept" | "description" | "unit_price">[]
): boolean {
  return items.some(
    (item) => item.concept.trim() || Boolean(item.description?.trim()) || item.unit_price > 0
  )
}

export function initialQuoteFlowStep(input: {
  clientName: string
  items: Pick<QuoteItem, "concept" | "description" | "unit_price">[]
  openPdf?: boolean
}): QuoteFlowStep {
  if (input.openPdf) return "pdf"
  if (!hasClientName(input.clientName)) return "client"
  return "items"
}

export function canOpenQuoteFlowStep(
  step: QuoteFlowStep,
  clientName: string,
  items: Pick<QuoteItem, "concept" | "description" | "unit_price">[]
): boolean {
  if (step === "client") return true
  if (step === "items") return hasClientName(clientName)
  return hasClientName(clientName) && hasFlowItems(items)
}

export function blankQuoteItem(quoteId: string, position = 0): QuoteItem {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    quote_id: quoteId,
    position,
    concept: "",
    description: null,
    quantity: 1,
    unit_price: 0,
    line_total: 0,
    created_at: now,
    updated_at: now,
  }
}

export function quoteNeedsBlankItem(items: Pick<QuoteItem, "concept" | "description" | "unit_price">[]): boolean {
  return items.length === 0
}

export function isBlankQuoteItem(
  item: Pick<QuoteItem, "concept" | "description" | "unit_price">
): boolean {
  return !item.concept.trim() && !Boolean(item.description?.trim()) && item.unit_price === 0
}

export function isNamedQuoteClient(
  quote: Pick<Quote, "client_name" | "client_id">
): boolean {
  return hasClientName(quote.client_name) || Boolean(quote.client_id)
}
