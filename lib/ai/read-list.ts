import type { SuggestedItem } from "@/lib/quotes/types"

export type ReadListResponse = {
  provider: "stub" | "openai" | "anthropic"
  items: SuggestedItem[]
  transcript: string
}

export const READ_LIST_STUB: ReadListResponse = {
  provider: "stub",
  items: [],
  transcript: "",
}

export async function readListFromImage(
  image: string,
  mime: string,
  quoteId?: string
): Promise<ReadListResponse> {
  const response = await fetch("/api/ai/read-list", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image, mime, quoteId }),
  })

  if (response.status === 401) {
    throw new Error("Inicia sesión para leer la lista")
  }
  if (response.status === 400) {
    throw new Error("Esa foto no se pudo usar. Prueba JPG o PNG.")
  }
  if (response.status === 429) {
    throw new Error("Demasiadas fotos. Intenta de nuevo en unos minutos")
  }
  if (response.status === 502) {
    throw new Error("No se pudo leer la lista ahora")
  }
  if (!response.ok) {
    throw new Error("No se pudo leer la lista")
  }

  return (await response.json()) as ReadListResponse
}
