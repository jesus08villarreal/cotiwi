import { DEFAULT_QUOTE_NOTES } from "@/lib/onboarding"
import type { Quote, QuoteItem } from "@/lib/quotes/types"

const pending = new Map<string, ReturnType<typeof setTimeout>>()

export function isAbandonedDraft(
  quote: Pick<Quote, "status" | "client_name" | "client_email" | "client_company" | "notes" | "ai_brief">,
  items: Pick<QuoteItem, "concept" | "description" | "quantity" | "unit_price">[],
  defaultNotes = DEFAULT_QUOTE_NOTES
): boolean {
  if (quote.status !== "draft") return false
  if (quote.client_name.trim()) return false
  if (quote.client_email.trim()) return false
  if (quote.client_company?.trim()) return false
  if (quote.ai_brief?.trim()) return false
  const notes = (quote.notes ?? "").trim()
  if (notes && notes !== defaultNotes.trim()) return false
  return !items.some(
    (item) =>
      item.concept.trim() ||
      Boolean(item.description?.trim()) ||
      item.unit_price !== 0 ||
      (item.quantity !== 0 && item.quantity !== 1)
  )
}

export function scheduleDiscardEmptyQuote(id: string, discard: () => void | Promise<void>, delayMs = 1800) {
  cancelDiscardEmptyQuote(id)
  pending.set(
    id,
    setTimeout(() => {
      pending.delete(id)
      void discard()
    }, delayMs)
  )
}

export function cancelDiscardEmptyQuote(id: string) {
  const timer = pending.get(id)
  if (timer) clearTimeout(timer)
  pending.delete(id)
}

export function shouldReuseEmptyDraft(pathname: string, emptyDraftId: string | null): boolean {
  if (pathname === "/app/quotes/new") return true
  if (!emptyDraftId) return false
  return pathname === `/app/quotes/${emptyDraftId}`
}
