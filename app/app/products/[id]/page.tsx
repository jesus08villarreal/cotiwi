import { notFound } from "next/navigation"
import { Suspense } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { ProductForm } from "@/components/products/product-form"
import { getProduct } from "@/lib/products"

export const instant = false

export const metadata = {
  title: "Editar producto",
}

async function ProductBody({ id }: { id: string }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const product = await getProduct(supabase, id)
  if (!product || product.user_id !== user.id) notFound()

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Catálogo</p>
        <h1 className="text-2xl font-semibold tracking-tight">{product.name}</h1>
        <p className="text-sm text-muted-foreground">Concepto y precio, sin IVA. El IVA va en la cotización.</p>
        <Link href="/app/products" className="mt-2 inline-block text-sm text-primary hover:underline">
          Todos los productos
        </Link>
      </div>
      <ProductForm userId={user.id} companyId={product.company_id} initial={product} />
    </div>
  )
}

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando producto…</p>}>
      <ProductFromParams params={params} />
    </Suspense>
  )
}

async function ProductFromParams({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ProductBody id={id} />
}
