export const QUOTE_ROW_MS = 180
export const QUOTE_STEP_MS = 240
export const SHEET_MS = 200
export const SHEET_OPEN_GUARD_MS = 80
export const SHEET_REOPEN_GUARD_MS = 80

const SHEET_REOPEN_LOCK = "data-sheet-reopen-lock"

let sheetReopenUntil = 0
let sheetReopenTimer: ReturnType<typeof setTimeout> | undefined

function nowMs() {
  return typeof performance !== "undefined" ? performance.now() : Date.now()
}

export function lockSheetReopen(ms = SHEET_REOPEN_GUARD_MS) {
  sheetReopenUntil = nowMs() + ms
  if (typeof document === "undefined" || !document.documentElement) return
  document.documentElement.setAttribute(SHEET_REOPEN_LOCK, "")
  if (sheetReopenTimer) clearTimeout(sheetReopenTimer)
  sheetReopenTimer = setTimeout(() => {
    if (nowMs() >= sheetReopenUntil) document.documentElement.removeAttribute(SHEET_REOPEN_LOCK)
  }, ms + 16)
}

export function isSheetReopenLocked() {
  return nowMs() < sheetReopenUntil
}

export function unlockSheetReopen() {
  sheetReopenUntil = 0
  if (sheetReopenTimer) {
    clearTimeout(sheetReopenTimer)
    sheetReopenTimer = undefined
  }
  if (typeof document === "undefined" || !document.documentElement) return
  document.documentElement.removeAttribute(SHEET_REOPEN_LOCK)
}

export function shouldCancelLockedSheetOpen(reason: string): boolean {
  return reason === "triggerPress"
}

export function shouldIgnoreSheetDismiss(openedAt: number, now: number, reason: string): boolean {
  if (now - openedAt >= SHEET_OPEN_GUARD_MS) return false
  return reason === "outsidePress" || reason === "swipe"
}

export function shouldIgnoreSheetPick(openedAt: number, now: number, armed: boolean): boolean {
  if (!armed) return false
  return now - openedAt < SHEET_OPEN_GUARD_MS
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
