import Link from "next/link"
import { Suspense } from "react"
import { PlusIcon } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { CompanyCard } from "@/components/companies/company-card"
import { buttonVariants } from "@/components/ui/button"
import { logoPublicUrl } from "@/lib/brand"
import { listCompaniesWithBrand } from "@/lib/companies"
import { APP_LOGO_SRC } from "@/lib/product"
import { cn } from "cn"

export const instant = false

export const metadata = {
  title: "Negocios",
}

function AddCompanyLink({ className }: { className?: string }) {
  return (
    <Link href="/app/companies/new" className={cn(buttonVariants(), "min-h-11", className)}>
      <PlusIcon />
      Agregar negocio
    </Link>
  )
}

async function CompaniesBody() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const [{ data: profile }, rows] = await Promise.all([
    supabase.from("profiles").select("active_company_id").eq("id", user.id).maybeSingle(),
    listCompaniesWithBrand(supabase, user.id),
  ])

  const activeId = profile?.active_company_id ?? rows[0]?.company.id ?? null

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-800">Marca</p>
          <h1 className="text-2xl font-semibold tracking-tight">Negocios</h1>
          <p className="text-sm text-muted-foreground">
            Nombre, logo, color y plantilla de cada negocio. El activo es el que usas al cotizar.
          </p>
        </div>
        <AddCompanyLink className="w-full sm:w-auto" />
      </div>

      {rows.length === 0 ? (
        <div className="overflow-hidden rounded-3xl bg-white ring-1 ring-foreground/10">
          <div className="h-1.5 bg-teal-700" />
          <div className="px-6 py-16 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={APP_LOGO_SRC} alt="" className="mx-auto mb-4 size-16 rounded-[14px] shadow-sm" />
            <h2 className="text-lg font-medium tracking-tight">Aún no hay negocios</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
              Agrega uno con nombre, logo, color y plantilla. Las cotizaciones quedan en ese negocio.
            </p>
            <AddCompanyLink className="mt-5" />
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {rows.map(({ company, brand }) => (
            <CompanyCard
              key={company.id}
              userId={user.id}
              company={company}
              brand={brand}
              active={company.id === activeId}
              logoUrl={logoPublicUrl(supabase, brand?.logo_path)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default function CompaniesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando negocios…</p>}>
      <CompaniesBody />
    </Suspense>
  )
}
