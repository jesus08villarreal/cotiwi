import { NextResponse } from "next/server"
import { z } from "zod"
import { READ_LIST_SYSTEM_PROMPT, READ_LIST_USER_PREFIX } from "@/lib/ai/prompt"
import {
  formatCatalogForPrompt,
  reconcileSuggestions,
  type CatalogProductInput,
  type ModelSuggestLine,
} from "@/lib/ai/match-catalog"
import { parseModelItems } from "@/lib/ai/parse-model-items"
import { READ_LIST_STUB } from "@/lib/ai/read-list"
import { getActiveCompanyId } from "@/lib/companies"
import { listProducts } from "@/lib/products"
import { createClient } from "@/lib/supabase/server"

export const maxDuration = 30

const bodySchema = z.object({
  image: z.string().min(32).max(2_500_000),
  mime: z.enum(["image/jpeg", "image/png", "image/webp"]).optional(),
  quoteId: z.string().uuid().optional(),
})

type Provider = "stub" | "openai" | "anthropic"

const rateLimit = new Map<string, number[]>()
const WINDOW_MS = 10 * 60 * 1000
const MAX_REQ = 8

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

function splitDataUrl(image: string): { mime: string; base64: string; url: string } {
  const match = image.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/)
  if (match) {
    return { mime: match[1], base64: match[2], url: image }
  }
  if (/^[A-Za-z0-9+/=]+$/.test(image.slice(0, 80)) && image.length > 32) {
    return { mime: "image/jpeg", base64: image, url: `data:image/jpeg;base64,${image}` }
  }
  throw new Error("invalid_image")
}

function userPrompt(products: CatalogProductInput[]): string {
  return `${READ_LIST_USER_PREFIX}\n\nCatálogo del negocio:\n${formatCatalogForPrompt(products)}`
}

function parseVision(raw: string | undefined): { lines: ModelSuggestLine[]; transcript: string } {
  if (!raw) throw new Error("provider_unavailable")
  const parsed = JSON.parse(raw) as { items?: unknown; transcript?: unknown }
  const transcript = typeof parsed.transcript === "string" ? parsed.transcript.slice(0, 2000) : ""
  return { lines: parseModelItems(raw), transcript }
}

async function fromOpenAi(imageUrl: string, products: CatalogProductInput[]) {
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
        { role: "system", content: READ_LIST_SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            { type: "text", text: userPrompt(products) },
            { type: "image_url", image_url: { url: imageUrl } },
          ],
        },
      ],
    }),
  })

  if (!response.ok) throw new Error("provider_unavailable")
  const json = (await response.json()) as {
    choices?: { message?: { content?: string } }[]
  }
  return parseVision(json.choices?.[0]?.message?.content)
}

async function fromAnthropic(mime: string, base64: string, products: CatalogProductInput[]) {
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
      system: READ_LIST_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: mime, data: base64 },
            },
            { type: "text", text: userPrompt(products) },
          ],
        },
      ],
    }),
  })

  if (!response.ok) throw new Error("provider_unavailable")
  const json = (await response.json()) as {
    content?: { type: string; text?: string }[]
  }
  const text = json.content?.find((block) => block.type === "text")?.text
  return parseVision(text)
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
    return NextResponse.json({ error: "invalid_image" }, { status: 400 })
  }

  let image: { mime: string; base64: string; url: string }
  try {
    image = splitDataUrl(parsed.data.image)
  } catch {
    return NextResponse.json({ error: "invalid_image" }, { status: 400 })
  }

  const products = await companyProducts(supabase, user.id, parsed.data.quoteId)
  const provider = (process.env.AI_PROVIDER || "stub") as Provider

  try {
    if (provider === "openai") {
      const { lines, transcript } = await fromOpenAi(image.url, products)
      return NextResponse.json({
        provider: "openai",
        items: reconcileSuggestions(lines, products),
        transcript,
      })
    }
    if (provider === "anthropic") {
      const { lines, transcript } = await fromAnthropic(image.mime, image.base64, products)
      return NextResponse.json({
        provider: "anthropic",
        items: reconcileSuggestions(lines, products),
        transcript,
      })
    }
    return NextResponse.json(READ_LIST_STUB)
  } catch (error) {
    const message = error instanceof Error ? error.message : "provider_unavailable"
    if (message === "missing_key") {
      return NextResponse.json(READ_LIST_STUB)
    }
    return NextResponse.json({ error: "provider_unavailable" }, { status: 502 })
  }
}
