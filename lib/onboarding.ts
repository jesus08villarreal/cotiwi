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
  name: "Café Aurora",
  email: "hola@cafeaurora.mx",
  company: "Café Aurora",
}

export const DEMO_ITEMS = [
  {
    concept: "Identidad visual",
    description: "Logo, paleta y tipografías. Hasta 3 revisiones.",
    quantity: 1,
    unit_price: 12_000,
  },
  {
    concept: "Landing page",
    description: "Una página responsive, copy base y handoff.",
    quantity: 1,
    unit_price: 18_500,
  },
  {
    concept: "Acompañamiento",
    description: "Dos sesiones de revisión y ajustes menores.",
    quantity: 1,
    unit_price: 4_500,
  },
] as const

export const DEFAULT_QUOTE_NOTES = `Vigencia de 30 días a partir de la fecha de emisión.
Precios en pesos mexicanos (MXN). El IVA del 16 % está desglosado en esta cotización.
Para iniciar: 50 % al aceptar y el resto contra entrega.
Cualquier alcance extra se cotiza por separado.`

export const DEFAULT_AI_BRIEF =
  "Identidad visual y landing page para cafetería en CDMX, con 3 revisiones y dos sesiones de acompañamiento."
