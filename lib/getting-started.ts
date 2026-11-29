import { GETTING_STARTED_KEY, PDF_DOWNLOADED_EVENT } from "@/lib/onboarding"

export type GettingStartedState = {
  dismissed: boolean
  pdf: boolean
}

function empty(): GettingStartedState {
  return { dismissed: false, pdf: false }
}

export function readGettingStarted(): GettingStartedState {
  if (typeof window === "undefined") return empty()
  try {
    const raw = window.localStorage.getItem(GETTING_STARTED_KEY)
    if (!raw) return empty()
    const parsed = JSON.parse(raw) as Partial<GettingStartedState>
    return {
      dismissed: Boolean(parsed.dismissed),
      pdf: Boolean(parsed.pdf),
    }
  } catch {
    return empty()
  }
}

export function writeGettingStarted(next: GettingStartedState) {
  window.localStorage.setItem(GETTING_STARTED_KEY, JSON.stringify(next))
  window.dispatchEvent(new Event(PDF_DOWNLOADED_EVENT))
}

export function markPdfDownloaded() {
  const current = readGettingStarted()
  writeGettingStarted({ ...current, pdf: true })
}

export function dismissGettingStarted() {
  const current = readGettingStarted()
  writeGettingStarted({ ...current, dismissed: true })
}

export function markOnboardingDone() {
  window.localStorage.setItem("cotiwi_onboarding_done", "1")
}
