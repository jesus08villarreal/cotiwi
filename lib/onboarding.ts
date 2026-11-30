export const ONBOARDING_PATH = "/app/onboarding"
export const ONBOARDING_DONE_KEY = "cotiwi_onboarding_done"
export const GETTING_STARTED_KEY = "cotiwi-getting-started"
export const PDF_DOWNLOADED_EVENT = "cotiwi:pdf-downloaded"

export type OnboardingGate = {
  onboarding_completed_at?: string | null
  active_company_id?: string | null
} | null | undefined

export function needsOnboarding(profile: OnboardingGate): boolean {
  if (!profile) return true
  if (!profile.onboarding_completed_at) return true
  if (!profile.active_company_id) return true
  return false
}

export function postAuthPath(profile: OnboardingGate, requestedNext?: string | null): string {
  if (needsOnboarding(profile)) return ONBOARDING_PATH
  if (
    requestedNext &&
    requestedNext.startsWith("/app") &&
    requestedNext !== ONBOARDING_PATH
  ) {
    return requestedNext
  }
  return "/app"
}

export const DEMO_CLIENT = {
  name: "Taller Hermanos Cruz",
  email: "",
  company: "Taller Hermanos Cruz",
}

export const DEMO_BUSINESS = {
  name: "Refacciones La 20",
  place: "Guadalupe, N.L.",
  initials: "L20",
  phone: "81 1234 5678",
}

export const DEMO_ITEMS = [
  {
    concept: "Juego de balatas delanteras",
    description: "Nissan Versa 2018",
    quantity: 1,
    unit_price: 1_280,
  },
  {
    concept: "Aceite 5W-30 + filtro",
    description: "4 litros, marca de mostrador",
    quantity: 1,
    unit_price: 780,
  },
  {
    concept: "Mano de obra",
    description: "Cambio de aceite y balatas",
    quantity: 1,
    unit_price: 450,
  },
] as const

export const DEFAULT_QUOTE_NOTES = `Vigencia de 15 días.
Precios en pesos mexicanos (MXN). IVA 16 % desglosado.
Sujeto a existencia.`

export const DEFAULT_AI_BRIEF =
  "Balatas delanteras, aceite 5W-30 y mano de obra para Nissan Versa 2018."
