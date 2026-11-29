import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { QuoteList } from "@/components/quotes/quote-list"
import { NewQuoteButton } from "@/components/quotes/new-quote-button"
import { mapQuote } from "@/lib/quotes/duplicate"
import { businessDisplayName, logoPublicUrl, mapBrand } from "@/lib/brand"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "cn"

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

  const brand = brandRow
    ? mapBrand(brandRow)
    : {
        user_id: user.id,
        business_name: "",
        logo_path: null,
        primary_color: "#0F766E",
        default_tax_rate: 16,
        currency: "MXN",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

  const quotes = (quoteRows ?? []).map(mapQuote)
  const businessName = businessDisplayName(brand, profile?.full_name)
  const logoUrl = logoPublicUrl(supabase, brand.logo_path)
  const needsBrand = !brand.business_name.trim()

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
      {needsBrand ? (
        <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-950">
          Completa tu marca para que el PDF se vea profesional.{" "}
          <Link href="/app/settings" className={cn(buttonVariants({ variant: "link" }), "h-auto px-0")}>
            Ir a ajustes
          </Link>
        </div>
      ) : null}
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
