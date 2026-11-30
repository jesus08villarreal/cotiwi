import { Suspense } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { ProductForm } from "@/components/products/product-form"
import { NoActiveCompany } from "@/components/layout/no-active-company"
import { getActiveCompanyId } from "@/lib/companies"

export const instant = false

export const metadata = {
  title: "Agregar producto",
}

async function NewProductBody() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const companyId = await getActiveCompanyId(supabase, user.id)

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Catálogo</p>
        <h1 className="text-2xl font-semibold tracking-tight">Agregar producto</h1>
        <p className="text-sm text-muted-foreground">Concepto y precio. El IVA se aplica en la cotización.</p>
        <Link href="/app/products" className="mt-2 inline-block text-sm text-primary hover:underline">
          Volver a productos
        </Link>
      </div>
      {companyId ? <ProductForm userId={user.id} companyId={companyId} /> : <NoActiveCompany noun="productos" />}
    </div>
  )
}

export default function NewProductPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando…</p>}>
      <NewProductBody />
    </Suspense>
  )
}
