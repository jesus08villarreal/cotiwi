import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { QuoteList } from "@/components/quotes/quote-list"
import { NewQuoteButton } from "@/components/quotes/new-quote-button"
import { mapQuote } from "@/lib/quotes/duplicate"
import { businessDisplayName, defaultBrand, logoPublicUrl, mapBrand } from "@/lib/brand"
import { getActiveCompanyId } from "@/lib/companies"

export const instant = false

export const metadata = {
  title: "Cotizaciones",
}

async function DashboardBody() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const companyId = await getActiveCompanyId(supabase, user.id)

  const [{ data: quoteRows }, { data: brandRow }, { data: profile }] = await Promise.all([
    companyId
      ? supabase
          .from("quotes")
          .select("*")
          .eq("company_id", companyId)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    companyId
      ? supabase.from("brand_settings").select("*").eq("company_id", companyId).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
  ])

  const brand = brandRow ? mapBrand(brandRow) : defaultBrand(user.id, companyId ?? "")
  const quotes = (quoteRows ?? []).map(mapQuote)
  const businessName = businessDisplayName(brand, profile?.full_name)
  const logoUrl = logoPublicUrl(supabase, brand.logo_path, brand.updated_at)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Cotizaciones</h1>
          <p className="text-sm text-muted-foreground">
            {businessName}: cliente, piezas, PDF. Se guarda sola.
          </p>
        </div>
        <NewQuoteButton />
      </div>
      <QuoteList quotes={quotes} brand={brand} businessName={businessName} logoUrl={logoUrl} />
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando cotizaciones…</p>}>
      <DashboardBody />
    </Suspense>
  )
}
