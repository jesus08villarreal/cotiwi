export const QUOTE_ROW_MS = 180
export const QUOTE_STEP_MS = 240
export const SHEET_OPEN_GUARD_MS = 400

export function shouldIgnoreSheetDismiss(openedAt: number, now: number, reason: string): boolean {
  if (now - openedAt >= SHEET_OPEN_GUARD_MS) return false
  return reason === "outsidePress" || reason === "swipe"
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export function quoteStepDelay(): number {
  return prefersReducedMotion() ? 0 : QUOTE_STEP_MS
}

export function quoteRowDelay(): number {
  return prefersReducedMotion() ? 0 : QUOTE_ROW_MS
}

export function scrollQuoteToTop() {
  window.scrollTo(0, 0)
}

export function revealQuoteItem(id: string) {
  const escaped = typeof CSS !== "undefined" ? CSS.escape(id) : id
  const node = document.querySelector<HTMLElement>(`[data-quote-item="${escaped}"]`)
  node?.scrollIntoView({ block: "nearest", inline: "nearest" })
}
