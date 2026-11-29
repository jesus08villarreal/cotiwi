import type { SuggestedItem } from "@/lib/quotes/types"

export type SuggestItemsResponse = {
  provider: "stub" | "openai" | "anthropic"
  items: SuggestedItem[]
}

export async function suggestItems(
  brief: string,
  quoteId?: string
): Promise<SuggestItemsResponse> {
  const response = await fetch("/api/ai/suggest-items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ brief, quoteId }),
  })

  if (response.status === 401) {
    throw new Error("Inicia sesión para sugerir un desglose")
  }
  if (response.status === 400) {
    throw new Error("Escribe una descripción del trabajo (1 a 4000 caracteres)")
  }
  if (response.status === 429) {
    throw new Error("Demasiadas solicitudes. Intenta de nuevo en unos minutos")
  }
  if (response.status === 502) {
    throw new Error("El proveedor de IA no está disponible")
  }
  if (!response.ok) {
    throw new Error("No se pudo sugerir el desglose")
  }

  return (await response.json()) as SuggestItemsResponse
}
