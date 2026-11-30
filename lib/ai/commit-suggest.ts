import { findProductByName, isNewProductName, saveProduct, type Product } from "@/lib/products"
import type { SuggestedItem } from "@/lib/quotes/types"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/types/database"

export type DraftSuggestLine = SuggestedItem & { included: boolean }

export type AcceptedSuggestItem = {
  concept: string
  description: string
  quantity: number
  unit_price: number
}

export async function commitSuggestLines({
  lines,
  products,
  supabase,
  userId,
  companyId,
}: {
  lines: DraftSuggestLine[]
  products: Product[]
  supabase: SupabaseClient<Database>
  userId: string
  companyId: string
}): Promise<{ accepted: AcceptedSuggestItem[]; catalog: Product[]; created: number }> {
  const chosen = lines.filter((line) => line.included && line.concept.trim())
  if (chosen.length === 0) {
    throw new Error("Deja al menos un renglón")
  }
  let catalog = products
  const accepted: AcceptedSuggestItem[] = []
  for (const line of chosen) {
    const name = line.concept.trim()
    const description = line.description.trim() || null
    const unitPrice = Number.isFinite(line.unit_price) ? Math.max(0, line.unit_price) : 0
    const existing = findProductByName(catalog, name)
    if (line.create_in_catalog && !existing) {
      const saved = await saveProduct(supabase, userId, companyId, {
        name,
        description,
        unit_price: unitPrice,
      })
      catalog = [...catalog.filter((row) => row.id !== saved.id), saved]
      accepted.push({
        concept: saved.name,
        description: saved.description ?? "",
        quantity: line.quantity || 1,
        unit_price: saved.unit_price,
      })
    } else {
      accepted.push({
        concept: existing?.name ?? name,
        description: existing && !line.description.trim() ? existing.description ?? "" : line.description,
        quantity: line.quantity || 1,
        unit_price: unitPrice,
      })
    }
  }
  const created = chosen.filter(
    (line) => line.create_in_catalog && isNewProductName(products, line.concept)
  ).length
  return {
    accepted,
    catalog: catalog.sort((a, b) => a.name.localeCompare(b.name, "es")),
    created,
  }
}
