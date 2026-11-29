import { notFound } from "next/navigation"
import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { QuoteEditor } from "@/components/quotes/quote-editor"
import { mapQuote, mapQuoteItem } from "@/lib/quotes/duplicate"
import { businessDisplayName, defaultBrand, logoPublicUrl, mapBrand } from "@/lib/brand"

export const instant = false

export const metadata = {
  title: "Editor de cotización",
}

async function EditorBody({ id }: { id: string }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const [{ data: quoteRow }, { data: itemRows }, { data: profile }] = await Promise.all([
    supabase.from("quotes").select("*").eq("id", id).maybeSingle(),
    supabase.from("quote_items").select("*").eq("quote_id", id).order("position"),
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
  ])

  if (!quoteRow) notFound()

  const quote = mapQuote(quoteRow)
  const { data: brandRow } = await supabase
    .from("brand_settings")
    .select("*")
    .eq("company_id", quote.company_id)
    .maybeSingle()
  const items = (itemRows ?? []).map(mapQuoteItem)
  const brand = brandRow ? mapBrand(brandRow) : defaultBrand(user.id, quote.company_id)

  return (
    <QuoteEditor
      initialQuote={quote}
      initialItems={items}
      businessName={businessDisplayName(brand, profile?.full_name)}
      primaryColor={brand.primary_color}
      logoUrl={logoPublicUrl(supabase, brand.logo_path)}
      template={brand.quote_template}
    />
  )
}

export default function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando editor…</p>}>
      <EditorFromParams params={params} />
    </Suspense>
  )
}

async function EditorFromParams({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <EditorBody id={id} />
}
