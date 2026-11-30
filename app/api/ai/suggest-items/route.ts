import { NextResponse } from "next/server"
import { z } from "zod"
import { SUGGEST_ITEMS_SYSTEM_PROMPT, SUGGEST_ITEMS_USER_PREFIX } from "@/lib/ai/prompt"
import {
  formatCatalogForPrompt,
  matchBriefToCatalog,
  reconcileSuggestions,
  type CatalogProductInput,
  type ModelSuggestLine,
} from "@/lib/ai/match-catalog"
import { getActiveCompanyId } from "@/lib/companies"
import { listProducts } from "@/lib/products"
import { createClient } from "@/lib/supabase/server"
import type { SuggestedItem } from "@/lib/quotes/types"

const bodySchema = z.object({
  brief: z.string().trim().min(1).max(4000),
  quoteId: z.string().uuid().optional(),
})

const itemSchema = z.object({
  concept: z.string().min(1).max(200),
  description: z.string().max(500).optional().default(""),
  quantity: z.number().positive().optional().default(1),
  product_id: z.string().uuid().nullable().optional(),
  create_in_catalog: z.boolean().optional(),
})

type Provider = "stub" | "openai" | "anthropic"

const rateLimit = new Map<string, number[]>()
const WINDOW_MS = 10 * 60 * 1000
const MAX_REQ = 10

function limited(userId: string): boolean {
  const now = Date.now()
  const recent = (rateLimit.get(userId) ?? []).filter((t) => now - t < WINDOW_MS)
  if (recent.length >= MAX_REQ) {
    rateLimit.set(userId, recent)
    return true
  }
  recent.push(now)
  rateLimit.set(userId, recent)
  return false
}

function userPrompt(brief: string, products: CatalogProductInput[]): string {
  return `${SUGGEST_ITEMS_USER_PREFIX}\n\n${brief}\n\nCatálogo del negocio:\n${formatCatalogForPrompt(products)}`
}

async function fromOpenAi(brief: string, products: CatalogProductInput[]): Promise<ModelSuggestLine[]> {
  const key = process.env.OPENAI_API_KEY
  if (!key) throw new Error("missing_key")

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SUGGEST_ITEMS_SYSTEM_PROMPT },
        { role: "user", content: userPrompt(brief, products) },
      ],
    }),
  })

  if (!response.ok) throw new Error("provider_unavailable")
  const json = (await response.json()) as {
    choices?: { message?: { content?: string } }[]
  }
  return parseModelItems(json.choices?.[0]?.message?.content)
}

async function fromAnthropic(brief: string, products: CatalogProductInput[]): Promise<ModelSuggestLine[]> {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) throw new Error("missing_key")

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5",
      max_tokens: 1024,
      system: SUGGEST_ITEMS_SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt(brief, products) }],
    }),
  })

  if (!response.ok) throw new Error("provider_unavailable")
  const json = (await response.json()) as {
    content?: { type: string; text?: string }[]
  }
  const text = json.content?.find((block) => block.type === "text")?.text
  return parseModelItems(text)
}

function parseModelItems(raw: string | undefined): ModelSuggestLine[] {
  if (!raw) throw new Error("provider_unavailable")
  const parsed = JSON.parse(raw) as { items?: unknown }
  return z.array(itemSchema).min(1).max(8).parse(parsed.items)
}

async function companyProducts(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  quoteId?: string
): Promise<CatalogProductInput[]> {
  let companyId: string | null = null
  if (quoteId) {
    const { data } = await supabase
      .from("quotes")
      .select("company_id")
      .eq("id", quoteId)
      .maybeSingle()
    companyId = data?.company_id ?? null
  }
  if (!companyId) companyId = await getActiveCompanyId(supabase, userId)
  if (!companyId) return []
  return listProducts(supabase, companyId)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  }

  if (limited(user.id)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 })
  }

  let json: unknown
  try {
    json = await request.json()
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 })
  }

  const parsed = bodySchema.safeParse(json)
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_brief" }, { status: 400 })
  }

  const products = await companyProducts(supabase, user.id, parsed.data.quoteId)
  const provider = (process.env.AI_PROVIDER || "stub") as Provider

  try {
    let items: SuggestedItem[]
    if (provider === "openai") {
      items = reconcileSuggestions(await fromOpenAi(parsed.data.brief, products), products)
      return NextResponse.json({ provider: "openai", items })
    }
    if (provider === "anthropic") {
      items = reconcileSuggestions(await fromAnthropic(parsed.data.brief, products), products)
      return NextResponse.json({ provider: "anthropic", items })
    }
    return NextResponse.json({
      provider: "stub",
      items: matchBriefToCatalog(parsed.data.brief, products),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "provider_unavailable"
    if (message === "missing_key") {
      return NextResponse.json({
        provider: "stub",
        items: matchBriefToCatalog(parsed.data.brief, products),
      })
    }
    return NextResponse.json({ error: "provider_unavailable" }, { status: 502 })
  }
}
