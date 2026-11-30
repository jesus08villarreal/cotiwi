import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/types/database"
import { calculateTotals, lineTotal } from "@/lib/quotes/calculations"
import { createDraftQuote } from "@/lib/quotes/create-draft"
import type { Quote } from "@/lib/quotes/types"

export type Product = {
  id: string
  company_id: string
  user_id: string
  name: string
  description: string | null
  unit_price: number
  created_at: string
  updated_at: string
}

export function mapProduct(row: Database["public"]["Tables"]["products"]["Row"]): Product {
  return {
    id: row.id,
    company_id: row.company_id,
    user_id: row.user_id,
    name: row.name,
    description: row.description,
    unit_price: Number(row.unit_price),
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

type NamedProduct = Pick<Product, "id" | "name" | "description" | "unit_price">

export function matchProducts<T extends NamedProduct>(products: T[], query: string, limit = 8): T[] {
  const q = query.trim().toLowerCase()
  if (!q) return products.slice(0, limit)
  const starts: T[] = []
  const contains: T[] = []
  for (const product of products) {
    const name = product.name.toLowerCase()
    const hay = `${name} ${product.description ?? ""}`.toLowerCase()
    if (name.startsWith(q)) starts.push(product)
    else if (hay.includes(q)) contains.push(product)
  }
  return [...starts, ...contains].slice(0, limit)
}

export function isNewProductName(products: NamedProduct[], query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return false
  return !products.some((product) => product.name.trim().toLowerCase() === q)
}

export function shouldSaveNewProduct(
  products: NamedProduct[],
  concept: string,
  unitPrice: number
): boolean {
  return isNewProductName(products, concept) && Number.isFinite(unitPrice) && unitPrice > 0
}

export function upsertProductList(products: Product[], saved: Product): Product[] {
  return [...products.filter((row) => row.id !== saved.id), saved].sort((a, b) =>
    a.name.localeCompare(b.name, "es")
  )
}

export function findProductByName<T extends NamedProduct>(products: T[], query: string): T | null {
  const q = query.trim().toLowerCase()
  if (!q) return null
  return products.find((product) => product.name.trim().toLowerCase() === q) ?? null
}

export function bestCatalogMatch<T extends NamedProduct>(products: T[], query: string): T | null {
  const q = query.trim().toLowerCase()
  if (q.length < 2) return null
  const exact = findProductByName(products, q)
  if (exact) return exact
  const ranked = matchProducts(products, q, 5)
  const top = ranked[0]
  if (!top) return null
  const name = top.name.toLowerCase()
  if (name.startsWith(q) || q.startsWith(name) || name.includes(q) || q.includes(name)) return top
  return null
}

export async function listProducts(
  supabase: SupabaseClient<Database>,
  companyId: string
): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("company_id", companyId)
    .order("name", { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapProduct)
}

export async function saveProduct(
  supabase: SupabaseClient<Database>,
  userId: string,
  companyId: string,
  input: { name: string; description?: string | null; unit_price: number }
): Promise<Product> {
  const name = input.name.trim()
  if (!name) throw new Error("Escribe un concepto para guardarlo")
  const description = input.description?.trim() || null
  const unitPrice = Number.isFinite(input.unit_price) ? Math.max(0, input.unit_price) : 0

  const { data: existing, error: findError } = await supabase
    .from("products")
    .select("*")
    .eq("company_id", companyId)
  if (findError) throw new Error(findError.message)
  const match = (existing ?? []).find((row) => row.name.trim().toLowerCase() === name.toLowerCase())

  if (match) {
    const { data, error } = await supabase
      .from("products")
      .update({ name, description, unit_price: unitPrice })
      .eq("id", match.id)
      .select()
      .single()
    if (error || !data) throw new Error(error?.message ?? "No se pudo actualizar el producto")
    return mapProduct(data)
  }

  const { data, error } = await supabase
    .from("products")
    .insert({
      user_id: userId,
      company_id: companyId,
      name,
      description,
      unit_price: unitPrice,
    })
    .select()
    .single()
  if (error || !data) throw new Error(error?.message ?? "No se pudo guardar el producto")
  return mapProduct(data)
}

export async function getProduct(
  supabase: SupabaseClient<Database>,
  id: string
): Promise<Product | null> {
  const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle()
  if (error) throw new Error(error.message)
  return data ? mapProduct(data) : null
}

export async function updateProduct(
  supabase: SupabaseClient<Database>,
  id: string,
  input: { name: string; description?: string | null; unit_price: number }
): Promise<Product> {
  const name = input.name.trim()
  if (!name) throw new Error("Escribe el concepto")
  const { data, error } = await supabase
    .from("products")
    .update({
      name,
      description: input.description?.trim() || null,
      unit_price: Number.isFinite(input.unit_price) ? Math.max(0, input.unit_price) : 0,
    })
    .eq("id", id)
    .select()
    .single()
  if (error || !data) throw new Error(error?.message ?? "No se pudo actualizar el producto")
  return mapProduct(data)
}

export async function deleteProduct(supabase: SupabaseClient<Database>, id: string): Promise<void> {
  const { error } = await supabase.from("products").delete().eq("id", id)
  if (error) throw new Error(error.message)
}

export async function useProductInQuote(
  supabase: SupabaseClient<Database>,
  userId: string,
  product: Product
): Promise<Quote> {
  const quote = await createDraftQuote(supabase, userId, product.company_id)
  const unitPrice = product.unit_price
  const { error } = await supabase.from("quote_items").insert({
    quote_id: quote.id,
    position: 0,
    concept: product.name,
    description: product.description,
    quantity: 1,
    unit_price: unitPrice,
    line_total: lineTotal(1, unitPrice),
  })
  if (error) {
    await supabase.from("quotes").delete().eq("id", quote.id)
    throw new Error(error.message)
  }
  const totals = calculateTotals(
    [{ quantity: 1, unit_price: unitPrice }],
    "none",
    0,
    quote.tax_rate
  )
  const { error: totalsError } = await supabase
    .from("quotes")
    .update({
      subtotal: totals.subtotal,
      discount_amount: totals.discount_amount,
      tax_amount: totals.tax_amount,
      total: totals.total,
    })
    .eq("id", quote.id)
  if (totalsError) throw new Error(totalsError.message)
  return { ...quote, ...totals }
}
