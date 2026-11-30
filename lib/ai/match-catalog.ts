import { bestCatalogMatch, findProductByName, type Product } from "@/lib/products"
import type { SuggestedItem } from "@/lib/quotes/types"

export type CatalogProductInput = Pick<Product, "id" | "name" | "description" | "unit_price">

export type ModelSuggestLine = {
  concept: string
  description?: string
  quantity?: number
  product_id?: string | null
  create_in_catalog?: boolean
}

const MAX_ITEMS = 8

export function splitBrief(brief: string): string[] {
  const seen = new Set<string>()
  const phrases: string[] = []
  const parts = brief
    .replace(/\r\n/g, "\n")
    .split(/[\n;]+/)
    .flatMap((part) => part.split(/\s*,\s*/))
    .flatMap((part) => part.split(/\s+y\s+|\s+e\s+/i))

  for (const raw of parts) {
    const phrase = raw.replace(/^[-•*]\s*/, "").trim()
    if (phrase.length < 2) continue
    const key = phrase.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    phrases.push(phrase)
    if (phrases.length >= MAX_ITEMS) break
  }
  return phrases
}

function fromCatalog(product: CatalogProductInput, quantity = 1): SuggestedItem {
  return {
    concept: product.name,
    description: product.description?.trim() || "",
    quantity,
    unit_price: product.unit_price,
    source: "catalog",
    product_id: product.id,
    create_in_catalog: false,
  }
}

function asNew(concept: string, description = "", quantity = 1): SuggestedItem {
  return {
    concept: concept.trim().slice(0, 200),
    description: description.trim().slice(0, 500),
    quantity,
    unit_price: 0,
    source: "new",
    product_id: null,
    create_in_catalog: true,
  }
}

export function matchBriefToCatalog(
  brief: string,
  products: CatalogProductInput[]
): SuggestedItem[] {
  const phrases = splitBrief(brief)
  if (phrases.length === 0) return []
  return reconcileSuggestions(
    phrases.map((phrase) => ({ concept: phrase, description: "", quantity: 1 })),
    products
  )
}

export function reconcileSuggestions(
  lines: ModelSuggestLine[],
  products: CatalogProductInput[]
): SuggestedItem[] {
  const usedIds = new Set<string>()
  const usedNames = new Set<string>()
  const items: SuggestedItem[] = []

  for (const line of lines) {
    if (items.length >= MAX_ITEMS) break
    const quantity = Number.isFinite(line.quantity) && (line.quantity ?? 0) > 0 ? line.quantity! : 1
    const concept = (line.concept ?? "").trim()
    if (!concept) continue

    const byId = line.product_id
      ? products.find((product) => product.id === line.product_id) ?? null
      : null
    const byName = findProductByName(products, concept)
    const byFuzzy = byId || byName ? null : bestCatalogMatch(products, concept)
    const matched = byId ?? byName ?? byFuzzy

    if (matched && !usedIds.has(matched.id)) {
      usedIds.add(matched.id)
      usedNames.add(matched.name.trim().toLowerCase())
      items.push(fromCatalog(matched, quantity))
      continue
    }

    const key = concept.toLowerCase()
    if (usedNames.has(key)) continue
    usedNames.add(key)
    items.push(asNew(concept, line.description ?? "", quantity))
  }

  return items
}

export function formatCatalogForPrompt(products: CatalogProductInput[]): string {
  if (products.length === 0) {
    return "El catálogo de este negocio está vacío. Propón ítems nuevos (create_in_catalog: true, product_id: null). No inventes precios."
  }
  return products
    .slice(0, 80)
    .map((product) => {
      const price = Number.isFinite(product.unit_price) ? product.unit_price.toFixed(2) : "0.00"
      const detail = product.description?.trim() ? ` | ${product.description.trim()}` : ""
      return `- id=${product.id} | ${product.name} | $${price}${detail}`
    })
    .join("\n")
}
