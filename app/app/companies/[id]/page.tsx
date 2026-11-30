import { notFound } from "next/navigation"
import { Suspense } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { BrandSettingsForm } from "@/components/brand/brand-settings-form"
import { DeleteCompanyButton } from "@/components/companies/delete-company-button"
import { defaultBrand, logoPublicUrl, mapBrand } from "@/lib/brand"

export const instant = false

export const metadata = {
  title: "Editar negocio",
}

async function CompanyBody({ id }: { id: string }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: company } = await supabase
    .from("companies")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle()

  if (!company) notFound()

  const { data: brandRow } = await supabase
    .from("brand_settings")
    .select("*")
    .eq("company_id", company.id)
    .maybeSingle()

  const brand = brandRow
    ? mapBrand(brandRow)
    : { ...defaultBrand(user.id, company.id), business_name: company.name }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Marca</p>
        <h1 className="text-2xl font-semibold tracking-tight">
          {company.name.trim() || "Negocio"}
        </h1>
        <p className="text-sm text-muted-foreground">
          Nombre, logo, color, plantilla e IVA de este negocio.
        </p>
        <Link href="/app/companies" className="mt-2 inline-block text-sm text-primary hover:underline">
          Todos los negocios
        </Link>
      </div>
      <BrandSettingsForm
        userId={user.id}
        companyId={company.id}
        initial={brand}
        initialLogoUrl={logoPublicUrl(supabase, brand.logo_path)}
      />
      <section className="max-w-2xl space-y-3 border-t border-destructive/20 pt-8">
        <h2 className="text-sm font-medium text-destructive">Eliminar negocio</h2>
        <p className="text-sm text-muted-foreground">
          Se borran su marca, contador y todas las cotizaciones de este negocio. No se puede deshacer.
        </p>
        <DeleteCompanyButton userId={user.id} companyId={company.id} name={company.name} />
      </section>
    </div>
  )
}

export default function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando negocio…</p>}>
      <CompanyFromParams params={params} />
    </Suspense>
  )
}

async function CompanyFromParams({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <CompanyBody id={id} />
}
