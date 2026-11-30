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

async function EditorBody({ id, openPdf }: { id: string; openPdf: boolean }) {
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
      logoUrl={logoPublicUrl(supabase, brand.logo_path, brand.updated_at)}
      template={brand.quote_template}
      initialShareOpen={openPdf}
    />
  )
}

export default function QuotePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ pdf?: string }>
}) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando editor…</p>}>
      <EditorFromParams params={params} searchParams={searchParams} />
    </Suspense>
  )
}

async function EditorFromParams({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ pdf?: string }>
}) {
  const { id } = await params
  const { pdf } = await searchParams
  return <EditorBody id={id} openPdf={pdf === "1"} />
}
