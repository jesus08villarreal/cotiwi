import Link from "next/link"
import { Suspense } from "react"
import { PlusIcon } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { buttonVariants } from "@/components/ui/button"
import { NoActiveCompany } from "@/components/layout/no-active-company"
import { ProductList } from "@/components/products/product-list"
import { getActiveCompanyId } from "@/lib/companies"
import { listProducts } from "@/lib/products"
import { cn } from "cn"

export const instant = false

export const metadata = {
  title: "Productos",
}

function AddProductLink({ className }: { className?: string }) {
  return (
    <Link href="/app/products/new" className={cn(buttonVariants(), "min-h-11", className)}>
      <PlusIcon />
      Agregar producto
    </Link>
  )
}

async function ProductsBody() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const companyId = await getActiveCompanyId(supabase, user.id)
  if (!companyId) {
    return (
      <div className="space-y-6">
        <Header />
        <NoActiveCompany noun="productos" />
      </div>
    )
  }

  const products = await listProducts(supabase, companyId)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Header />
        <AddProductLink className="w-full sm:w-auto" />
      </div>

      <ProductList products={products} userId={user.id} />
    </div>
  )
}

function Header() {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Catálogo</p>
      <h1 className="text-2xl font-semibold tracking-tight">Productos</h1>
      <p className="text-sm text-muted-foreground">
        Precio y detalle. Sin inventario. Se reutilizan al cotizar.
      </p>
    </div>
  )
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando productos…</p>}>
      <ProductsBody />
    </Suspense>
  )
}
