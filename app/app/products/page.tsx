import Link from "next/link"
import { Suspense } from "react"
import { PlusIcon } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { buttonVariants } from "@/components/ui/button"
import { NoActiveCompany } from "@/components/layout/no-active-company"
import { UseProductButton } from "@/components/products/use-product-button"
import { getActiveCompanyId } from "@/lib/companies"
import { formatMxn } from "@/lib/money"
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

      {products.length === 0 ? (
        <div className="overflow-hidden rounded-3xl bg-white ring-1 ring-foreground/10">
          <div className="h-1.5 bg-primary" />
          <div className="px-6 py-16 text-center">
            <h2 className="text-lg font-medium tracking-tight">Aún no hay productos</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
              Nombre, detalle y precio. Luego los eliges en la cotización o los usas desde aquí.
            </p>
            <AddProductLink className="mt-5" />
          </div>
        </div>
      ) : (
        <ul className="overflow-hidden rounded-3xl bg-white ring-1 ring-foreground/10">
          {products.map((product, index) => (
            <li
              key={product.id}
              className={`flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
                index === 0 ? "" : "border-t border-foreground/8"
              }`}
            >
              <Link href={`/app/products/${product.id}`} className="min-w-0 flex-1">
                <span className="block truncate font-medium">{product.name}</span>
                <span className="block truncate text-sm text-muted-foreground">
                  {product.description?.trim() ? `${product.description} · ` : ""}
                  {formatMxn(product.unit_price)}
                </span>
              </Link>
              <UseProductButton userId={user.id} product={product} className="w-full shrink-0 sm:w-auto" />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Header() {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Catálogo</p>
      <h1 className="text-2xl font-semibold tracking-tight">Productos</h1>
      <p className="text-sm text-muted-foreground">
        Precio y detalle del negocio activo. Se reutilizan al cotizar.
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
