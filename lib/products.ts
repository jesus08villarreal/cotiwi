import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/types/database"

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

export function matchProducts(products: Product[], query: string, limit = 8): Product[] {
  const q = query.trim().toLowerCase()
  if (!q) return products.slice(0, limit)
  const starts: Product[] = []
  const contains: Product[] = []
  for (const product of products) {
    const name = product.name.toLowerCase()
    if (name.startsWith(q)) starts.push(product)
    else if (name.includes(q)) contains.push(product)
  }
  return [...starts, ...contains].slice(0, limit)
}

export function isNewProductName(products: Product[], query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return false
  return !products.some((product) => product.name.trim().toLowerCase() === q)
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
