import { NextResponse } from "next/server"
import { z } from "zod"
import { SUGGEST_ITEMS_SYSTEM_PROMPT, SUGGEST_ITEMS_USER_PREFIX } from "@/lib/ai/prompt"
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

function stubItems(brief: string): SuggestedItem[] {
  const parts = brief
    .split(/[.!?\n]+/)
    .map((part) => part.trim())
    .filter(Boolean)

  const fallbacks = [
    "Alcance principal",
    "Entregables y revisiones",
    "Acompañamiento",
  ]

  return [0, 1, 2].map((index) => {
    const source = parts[index] || fallbacks[index]
    const concept = source.slice(0, 80)
    return {
      concept,
      description:
        index === 0
          ? `Trabajo descrito: ${brief.slice(0, 180)}`
          : `Incluye lo necesario para completar: ${concept}`,
      quantity: 1,
    }
  })
}

async function fromOpenAi(brief: string): Promise<SuggestedItem[]> {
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
        { role: "user", content: `${SUGGEST_ITEMS_USER_PREFIX}\n\n${brief}` },
      ],
    }),
  })

  if (!response.ok) throw new Error("provider_unavailable")
  const json = (await response.json()) as {
    choices?: { message?: { content?: string } }[]
  }
  return parseItems(json.choices?.[0]?.message?.content)
}

async function fromAnthropic(brief: string): Promise<SuggestedItem[]> {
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
      messages: [
        {
          role: "user",
          content: `${SUGGEST_ITEMS_USER_PREFIX}\n\n${brief}`,
        },
      ],
    }),
  })

  if (!response.ok) throw new Error("provider_unavailable")
  const json = (await response.json()) as {
    content?: { type: string; text?: string }[]
  }
  const text = json.content?.find((block) => block.type === "text")?.text
  return parseItems(text)
}

function parseItems(raw: string | undefined): SuggestedItem[] {
  if (!raw) throw new Error("provider_unavailable")
  const parsed = JSON.parse(raw) as { items?: unknown }
  const items = z.array(itemSchema).min(1).max(8).parse(parsed.items)
  return items.map((item) => ({
    concept: item.concept,
    description: item.description,
    quantity: item.quantity,
  }))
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

  const provider = (process.env.AI_PROVIDER || "stub") as Provider

  try {
    if (provider === "openai") {
      const items = await fromOpenAi(parsed.data.brief)
      return NextResponse.json({ provider: "openai", items })
    }
    if (provider === "anthropic") {
      const items = await fromAnthropic(parsed.data.brief)
      return NextResponse.json({ provider: "anthropic", items })
    }
    return NextResponse.json({
      provider: "stub",
      items: stubItems(parsed.data.brief),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "provider_unavailable"
    if (message === "missing_key") {
      return NextResponse.json({
        provider: "stub",
        items: stubItems(parsed.data.brief),
      })
    }
    return NextResponse.json({ error: "provider_unavailable" }, { status: 502 })
  }
}
