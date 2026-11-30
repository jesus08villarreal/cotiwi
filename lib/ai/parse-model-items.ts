import { z } from "zod"
import type { ModelSuggestLine } from "@/lib/ai/match-catalog"

export const modelItemSchema = z.object({
  concept: z.string().min(1).max(200),
  description: z.string().max(500).optional().default(""),
  quantity: z.number().positive().optional().default(1),
  product_id: z.string().uuid().nullable().optional(),
  create_in_catalog: z.boolean().optional(),
})

export function parseModelItems(raw: string | undefined): ModelSuggestLine[] {
  if (!raw) throw new Error("provider_unavailable")
  const parsed = JSON.parse(raw) as { items?: unknown }
  return z.array(modelItemSchema).min(1).max(8).parse(parsed.items)
}
