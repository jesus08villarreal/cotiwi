import type { SupabaseClient } from "@supabase/supabase-js"
import { LIST_PHOTOS_BUCKET, isOwnListPhotoPath, listPhotoObjectPath } from "@/lib/ai/list-photos"
import { reconcileSuggestions, type ModelSuggestLine } from "@/lib/ai/match-catalog"
import type { CatalogProductInput } from "@/lib/ai/match-catalog"
import type { Database } from "@/types/database"
import type { SuggestedItem } from "@/lib/quotes/types"

export type ReadListProvider = "stub" | "openrouter"

export type ReadListResponse = {
  provider: ReadListProvider
  items: SuggestedItem[]
  transcript: string
}

export const READ_LIST_STUB: ReadListResponse = {
  provider: "stub",
  items: [],
  transcript: "",
}

export async function uploadListPhoto(
  supabase: SupabaseClient<Database>,
  userId: string,
  companyId: string,
  blob: Blob
): Promise<string> {
  const path = listPhotoObjectPath(userId, companyId)
  const { error } = await supabase.storage.from(LIST_PHOTOS_BUCKET).upload(path, blob, {
    upsert: false,
    contentType: "image/jpeg",
  })
  if (error) throw new Error("No se pudo subir la foto")
  return path
}

function asResponse(raw: unknown): ReadListResponse | null {
  if (!raw || typeof raw !== "object") return null
  const data = raw as Partial<ReadListResponse>
  if (data.provider !== "stub" && data.provider !== "openrouter") return null
  if (!Array.isArray(data.items)) return null
  return {
    provider: data.provider,
    items: data.items,
    transcript: typeof data.transcript === "string" ? data.transcript : "",
  }
}

function withCatalog(result: ReadListResponse, products: CatalogProductInput[]): ReadListResponse {
  const lines: ModelSuggestLine[] = result.items.map((item) => ({
    concept: item.concept,
    description: item.description,
    quantity: item.quantity,
    product_id: item.product_id,
    create_in_catalog: item.create_in_catalog,
  }))
  return { ...result, items: reconcileSuggestions(lines, products) }
}

async function fromEdge(
  supabase: SupabaseClient<Database>,
  path: string,
  quoteId: string,
  companyId: string
): Promise<ReadListResponse | null> {
  const { data, error } = await supabase.functions.invoke("read-list", {
    body: { path, quoteId, companyId },
  })
  if (error) return null
  return asResponse(data)
}

async function fromApi(path: string, quoteId: string, companyId: string): Promise<ReadListResponse> {
  const response = await fetch("/api/ai/read-list", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path, quoteId, companyId }),
  })

  if (response.status === 401) {
    throw new Error("Inicia sesión para leer el recado")
  }
  if (response.status === 400) {
    throw new Error("Esa foto no se pudo usar. Prueba JPG o PNG.")
  }
  if (response.status === 429) {
    throw new Error("Demasiadas fotos. Intenta de nuevo en unos minutos")
  }
  if (response.status === 502) {
    throw new Error("No se pudo leer el recado ahora")
  }
  if (!response.ok) {
    throw new Error("No se pudo leer el recado")
  }

  const parsed = asResponse(await response.json())
  return parsed ?? READ_LIST_STUB
}

export async function readListFromPath(
  supabase: SupabaseClient<Database>,
  input: {
    path: string
    quoteId: string
    companyId: string
    userId: string
    products: CatalogProductInput[]
  }
): Promise<ReadListResponse> {
  if (!isOwnListPhotoPath(input.userId, input.path)) {
    throw new Error("Esa foto no se pudo usar. Prueba JPG o PNG.")
  }

  const edge = await fromEdge(supabase, input.path, input.quoteId, input.companyId)
  if (edge && edge.provider === "openrouter") {
    return withCatalog(edge, input.products)
  }

  const api = await fromApi(input.path, input.quoteId, input.companyId)
  if (api.provider === "openrouter") {
    return withCatalog(api, input.products)
  }

  return withCatalog(edge ?? api, input.products)
}
