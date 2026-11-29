import type { QuoteTemplateId } from "@/lib/quotes/types"

export type QuoteTemplateMeta = {
  id: QuoteTemplateId
  name: string
  tagline: string
  description: string
}

export const QUOTE_TEMPLATES: QuoteTemplateMeta[] = [
  {
    id: "classic",
    name: "Clásico",
    tagline: "Limpio y profesional",
    description: "Barra de color, tabla con encabezado y totales claros. El más versátil.",
  },
  {
    id: "minimal",
    name: "Minimal",
    tagline: "Aire y tipografía ligera",
    description: "Poco color, líneas finas y mucho espacio. Ideal si tu marca es sobria.",
  },
  {
    id: "bold",
    name: "Bold",
    tagline: "Presencia y contraste",
    description: "Header a color, números grandes y tabla de alto contraste.",
  },
  {
    id: "editorial",
    name: "Editorial",
    tagline: "Revista, con serifa",
    description: "Titulares serif, franja lateral y tabla sin relleno. Se ve de estudio.",
  },
]

const TEMPLATE_IDS = new Set<string>(QUOTE_TEMPLATES.map((item) => item.id))

export function parseQuoteTemplate(value: string | null | undefined): QuoteTemplateId {
  if (value && TEMPLATE_IDS.has(value)) return value as QuoteTemplateId
  return "classic"
}

export function templateMeta(id: QuoteTemplateId): QuoteTemplateMeta {
  return QUOTE_TEMPLATES.find((item) => item.id === id) ?? QUOTE_TEMPLATES[0]
}
