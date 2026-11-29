import type { QuoteStatus } from "@/lib/quotes/types"

export const STATUS_LABEL: Record<QuoteStatus, string> = {
  draft: "Borrador",
  final: "Final",
  archived: "Archivada",
}
