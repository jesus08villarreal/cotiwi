import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { QuoteList } from "@/components/quotes/quote-list"
import { NewQuoteButton } from "@/components/quotes/new-quote-button"
import { mapQuote } from "@/lib/quotes/duplicate"
import { businessDisplayName, defaultBrand, logoPublicUrl, mapBrand } from "@/lib/brand"

export const metadata = {
  title: "Cotizaciones",
}

async function DashboardBody() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const [{ data: quoteRows }, { data: brandRow }, { data: profile }] = await Promise.all([
    supabase.from("quotes").select("*").order("created_at", { ascending: false }),
    supabase.from("brand_settings").select("*").eq("user_id", user.id).maybeSingle(),
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
  ])

  const brand = brandRow ? mapBrand(brandRow) : defaultBrand(user.id)

  const quotes = (quoteRows ?? []).map(mapQuote)
  const businessName = businessDisplayName(brand, profile?.full_name)
  const logoUrl = logoPublicUrl(supabase, brand.logo_path)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Cotizaciones</h1>
          <p className="text-sm text-muted-foreground">
            Crea, duplica y descarga PDFs en MXN. Un PDF listo en unos 10 segundos.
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
