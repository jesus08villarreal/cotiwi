import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from "jsr:@supabase/supabase-js@2"

const OPENROUTER_CHAT_URL = "https://openrouter.ai/api/v1/chat/completions"
const OPENROUTER_VISION_MODEL = "openai/gpt-4o-mini"
const BUCKET = "list-photos"
const MAX_ITEMS = 8

const SYSTEM_PROMPT = `Eres asistente de Cotiwi. Recibes la FOTO de una lista a mano (mostrador, taller, oficio en México).
Lee lo que está escrito y arma ítems PARA UNA COTIZACIÓN usando PRIMERO el catálogo del negocio.

Reglas:
- Extrae cada renglón: concepto, cantidad si se ve, detalle opcional.
- Si coincide con un producto del catálogo, usa ese product_id y el nombre del catálogo. create_in_catalog = false.
- Si no está, propón ítem nuevo (product_id null, create_in_catalog true).
- No inventes precios ni piezas que no estén en la foto.
- Español de México, 1 a 8 ítems.
- Responde SOLO un JSON:
{"transcript":"...texto leído...","items":[{"concept":"...","description":"...","quantity":1,"product_id":null,"create_in_catalog":true}]}`

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

type CatalogProduct = {
  id: string
  name: string
  description: string | null
  unit_price: number
}

type ModelLine = {
  concept: string
  description: string
  quantity: number
  product_id: string | null
  create_in_catalog?: boolean
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  })
}

function ownPath(userId: string, path: unknown): path is string {
  if (typeof path !== "string" || !path || path.includes("..") || path.startsWith("/")) {
    return false
  }
  return path.startsWith(`${userId}/`) && path.length < 400
}

function formatCatalog(products: CatalogProduct[]): string {
  if (products.length === 0) {
    return "El catálogo de este negocio está vacío. Propón ítems nuevos (create_in_catalog: true, product_id: null). No inventes precios."
  }
  return products
    .slice(0, 80)
    .map((product) => {
      const price = Number.isFinite(product.unit_price) ? product.unit_price.toFixed(2) : "0.00"
      const detail = product.description?.trim() ? ` | ${product.description.trim()}` : ""
      return `- id=${product.id} | ${product.name} | $${price}${detail}`
    })
    .join("\n")
}

function findByName(products: CatalogProduct[], query: string): CatalogProduct | null {
  const q = query.trim().toLowerCase()
  if (!q) return null
  return products.find((product) => product.name.trim().toLowerCase() === q) ?? null
}

function bestMatch(products: CatalogProduct[], query: string): CatalogProduct | null {
  const q = query.trim().toLowerCase()
  if (q.length < 2) return null
  const exact = findByName(products, q)
  if (exact) return exact
  const starts: CatalogProduct[] = []
  const contains: CatalogProduct[] = []
  for (const product of products) {
    const name = product.name.toLowerCase()
    if (name.startsWith(q)) starts.push(product)
    else if (name.includes(q)) contains.push(product)
  }
  const top = starts[0] ?? contains[0]
  if (!top) return null
  const name = top.name.toLowerCase()
  if (name.startsWith(q) || q.startsWith(name) || name.includes(q) || q.includes(name)) return top
  return null
}

function reconcile(lines: ModelLine[], products: CatalogProduct[]) {
  const usedIds = new Set<string>()
  const usedNames = new Set<string>()
  const items: Array<{
    concept: string
    description: string
    quantity: number
    unit_price: number
    source: "catalog" | "new"
    product_id: string | null
    create_in_catalog: boolean
  }> = []

  for (const line of lines) {
    if (items.length >= MAX_ITEMS) break
    const quantity = Number.isFinite(line.quantity) && line.quantity > 0 ? line.quantity : 1
    const concept = (line.concept ?? "").trim()
    if (!concept) continue
    const byId = line.product_id
      ? products.find((product) => product.id === line.product_id) ?? null
      : null
    const byName = findByName(products, concept)
    const byFuzzy = byId || byName ? null : bestMatch(products, concept)
    const matched = byId ?? byName ?? byFuzzy
    if (matched && !usedIds.has(matched.id)) {
      usedIds.add(matched.id)
      usedNames.add(matched.name.trim().toLowerCase())
      items.push({
        concept: matched.name,
        description: matched.description?.trim() || "",
        quantity,
        unit_price: Number(matched.unit_price) || 0,
        source: "catalog",
        product_id: matched.id,
        create_in_catalog: false,
      })
      continue
    }
    const key = concept.toLowerCase()
    if (usedNames.has(key)) continue
    usedNames.add(key)
    items.push({
      concept: concept.slice(0, 200),
      description: (line.description ?? "").trim().slice(0, 500),
      quantity,
      unit_price: 0,
      source: "new",
      product_id: null,
      create_in_catalog: true,
    })
  }
  return items
}

function parseVision(raw: string | undefined): { lines: ModelLine[]; transcript: string } {
  if (!raw) throw new Error("provider_unavailable")
  const parsed = JSON.parse(raw) as { items?: unknown; transcript?: unknown }
  if (!Array.isArray(parsed.items) || parsed.items.length < 1) {
    throw new Error("provider_unavailable")
  }
  const transcript = typeof parsed.transcript === "string" ? parsed.transcript.slice(0, 2000) : ""
  const lines: ModelLine[] = []
  for (const row of parsed.items.slice(0, MAX_ITEMS)) {
    if (!row || typeof row !== "object") continue
    const item = row as Record<string, unknown>
    const concept = typeof item.concept === "string" ? item.concept.trim() : ""
    if (!concept) continue
    const quantity = typeof item.quantity === "number" && item.quantity > 0 ? item.quantity : 1
    lines.push({
      concept: concept.slice(0, 200),
      description: typeof item.description === "string" ? item.description.slice(0, 500) : "",
      quantity,
      product_id: typeof item.product_id === "string" ? item.product_id : null,
      create_in_catalog: item.create_in_catalog === true,
    })
  }
  if (lines.length === 0) throw new Error("provider_unavailable")
  return { lines, transcript }
}

async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let binary = ""
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }
  if (req.method !== "POST") {
    return json({ error: "method_not_allowed" }, 405)
  }

  const authHeader = req.headers.get("Authorization")
  if (!authHeader) return json({ error: "unauthorized" }, 401)

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    { global: { headers: { Authorization: authHeader } } }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return json({ error: "unauthorized" }, 401)

  let body: { path?: unknown; quoteId?: unknown; companyId?: unknown }
  try {
    body = await req.json()
  } catch {
    return json({ error: "invalid_json" }, 400)
  }

  if (!ownPath(user.id, body.path)) {
    return json({ error: "invalid_image" }, 400)
  }
  const path = body.path

  const { data: file, error: downloadError } = await supabase.storage.from(BUCKET).download(path)
  if (downloadError || !file) {
    return json({ error: "invalid_image" }, 400)
  }

  let companyId: string | null =
    typeof body.companyId === "string" ? body.companyId : null
  if (typeof body.quoteId === "string") {
    const { data: quote } = await supabase
      .from("quotes")
      .select("company_id")
      .eq("id", body.quoteId)
      .maybeSingle()
    if (quote?.company_id) companyId = quote.company_id
  }

  let products: CatalogProduct[] = []
  if (companyId) {
    const { data } = await supabase
      .from("products")
      .select("id, name, description, unit_price")
      .eq("company_id", companyId)
      .order("name")
    products = (data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      unit_price: Number(row.unit_price),
    }))
  }

  const key = Deno.env.get("OPENROUTER_API_KEY")?.trim()
  if (!key) {
    return json({ provider: "stub", items: [], transcript: "" })
  }

  try {
    const mime = file.type || "image/jpeg"
    const imageUrl = `data:${mime};base64,${await blobToBase64(file)}`
    const catalogText = formatCatalog(products)
    const response = await fetch(OPENROUTER_CHAT_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://cotiwi.vercel.app",
        "X-Title": "Cotiwi",
      },
      body: JSON.stringify({
        model: OPENROUTER_VISION_MODEL,
        max_tokens: 1024,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Lee esta lista a mano y ármala con el catálogo. Foto del mostrador.\n\nCatálogo del negocio:\n${catalogText}`,
              },
              { type: "image_url", image_url: { url: imageUrl } },
            ],
          },
        ],
      }),
    })
    if (!response.ok) throw new Error("provider_unavailable")
    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[]
    }
    const { lines, transcript } = parseVision(payload.choices?.[0]?.message?.content)
    return json({
      provider: "openrouter",
      items: reconcile(lines, products),
      transcript,
    })
  } catch {
    return json({ error: "provider_unavailable" }, 502)
  }
})
