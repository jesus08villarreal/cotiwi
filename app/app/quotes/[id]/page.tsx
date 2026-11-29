import { notFound } from "next/navigation"
import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { QuoteEditor } from "@/components/quotes/quote-editor"
import { mapQuote, mapQuoteItem } from "@/lib/quotes/duplicate"
import { businessDisplayName, logoPublicUrl, mapBrand } from "@/lib/brand"

export const metadata = {
  title: "Editor de cotización",
}

async function EditorBody({ id }: { id: string }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const [{ data: quoteRow }, { data: itemRows }, { data: brandRow }, { data: profile }] =
    await Promise.all([
      supabase.from("quotes").select("*").eq("id", id).maybeSingle(),
      supabase.from("quote_items").select("*").eq("quote_id", id).order("position"),
      supabase.from("brand_settings").select("*").eq("user_id", user.id).maybeSingle(),
      supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    ])

  if (!quoteRow) notFound()

  const quote = mapQuote(quoteRow)
  const items = (itemRows ?? []).map(mapQuoteItem)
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

  return (
    <QuoteEditor
      initialQuote={quote}
      initialItems={items}
      businessName={businessDisplayName(brand, profile?.full_name)}
      primaryColor={brand.primary_color}
      logoUrl={logoPublicUrl(supabase, brand.logo_path)}
    />
  )
}

export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando editor…</p>}>
      <EditorBody id={id} />
    </Suspense>
  )
}
