import { NextResponse } from "next/server"
import { z } from "zod"
import { isOwnListPhotoPath, LIST_PHOTOS_BUCKET } from "@/lib/ai/list-photos"
import {
  reconcileSuggestions,
  type CatalogProductInput,
} from "@/lib/ai/match-catalog"
import { getOpenRouterKey, readListWithOpenRouter } from "@/lib/ai/openrouter"
import { READ_LIST_STUB } from "@/lib/ai/read-list"
import { getActiveCompanyId } from "@/lib/companies"
import { listProducts } from "@/lib/products"
import { createClient } from "@/lib/supabase/server"

export const maxDuration = 30

const bodySchema = z.object({
  path: z.string().min(10).max(400),
  quoteId: z.string().uuid().optional(),
  companyId: z.string().uuid().optional(),
})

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

async function blobToDataUrl(blob: Blob): Promise<string> {
  const buffer = Buffer.from(await blob.arrayBuffer())
  const mime = blob.type || "image/jpeg"
  return `data:${mime};base64,${buffer.toString("base64")}`
}

async function companyProducts(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  quoteId?: string,
  companyId?: string
): Promise<CatalogProductInput[]> {
  let resolved = companyId ?? null
  if (quoteId) {
    const { data } = await supabase
      .from("quotes")
      .select("company_id")
      .eq("id", quoteId)
      .maybeSingle()
    if (data?.company_id) resolved = data.company_id
  }
  if (!resolved) resolved = await getActiveCompanyId(supabase, userId)
  if (!resolved) return []
  return listProducts(supabase, resolved)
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
  if (!parsed.success || !isOwnListPhotoPath(user.id, parsed.data.path)) {
    return NextResponse.json({ error: "invalid_image" }, { status: 400 })
  }

  const { data: file, error } = await supabase.storage
    .from(LIST_PHOTOS_BUCKET)
    .download(parsed.data.path)
  if (error || !file) {
    return NextResponse.json({ error: "invalid_image" }, { status: 400 })
  }

  const products = await companyProducts(
    supabase,
    user.id,
    parsed.data.quoteId,
    parsed.data.companyId
  )

  if (!getOpenRouterKey()) {
    return NextResponse.json(READ_LIST_STUB)
  }

  try {
    const { lines, transcript } = await readListWithOpenRouter(
      await blobToDataUrl(file),
      products
    )
    return NextResponse.json({
      provider: "openrouter",
      items: reconcileSuggestions(lines, products),
      transcript,
    })
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : "provider_unavailable"
    if (message === "missing_key") {
      return NextResponse.json(READ_LIST_STUB)
    }
    return NextResponse.json({ error: "provider_unavailable" }, { status: 502 })
  }
}
