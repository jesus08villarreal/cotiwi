"use client"

import { useState } from "react"
import { pdf } from "@react-pdf/renderer"
import { DownloadIcon, Loader2Icon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { QuotePdfDocument } from "@/components/pdf/quote-pdf-document"
import { logoToDataUrl } from "@/lib/logo-data"
import { quotePdfFilename } from "@/lib/slug"
import { markPdfDownloaded } from "@/lib/getting-started"
import { APP_LOGO_PNG } from "@/lib/product"
import { parseQuoteTemplate } from "@/lib/quotes/templates"
import type { Quote, QuoteItem, QuoteTemplateId } from "@/lib/quotes/types"

type Props = {
  quote: Quote
  items: QuoteItem[]
  businessName: string
  primaryColor: string
  logoUrl: string | null
  template?: QuoteTemplateId | string | null
  variant?: "default" | "outline" | "ghost"
  size?: "default" | "sm" | "lg" | "icon"
  className?: string
  label?: string
}

export async function downloadQuotePdf(input: {
  quote: Quote
  items: QuoteItem[]
  businessName: string
  primaryColor: string
  logoUrl: string | null
  template?: QuoteTemplateId | string | null
}) {
  const logoSrc = await logoToDataUrl(input.logoUrl)
  const appLogoSrc = await logoToDataUrl(`${window.location.origin}${APP_LOGO_PNG}`)
  const blob = await pdf(
    <QuotePdfDocument
      quote={input.quote}
      items={input.items}
      businessName={input.businessName}
      primaryColor={input.primaryColor}
      logoSrc={logoSrc}
      appLogoSrc={appLogoSrc}
      template={parseQuoteTemplate(input.template)}
    />
  ).toBlob()

  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = quotePdfFilename(input.quote.number, input.quote.client_name)
  anchor.click()
  URL.revokeObjectURL(url)
  markPdfDownloaded()
}

export function QuotePdfDownload({
  quote,
  items,
  businessName,
  primaryColor,
  logoUrl,
  template,
  variant = "outline",
  size = "default",
  className,
  label = "Descargar PDF",
}: Props) {
  const [busy, setBusy] = useState(false)

  async function onClick() {
    setBusy(true)
    try {
      await downloadQuotePdf({ quote, items, businessName, primaryColor, logoUrl, template })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo generar el PDF")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button type="button" variant={variant} size={size} className={className} onClick={onClick} disabled={busy}>
      {busy ? <Loader2Icon className="animate-spin" /> : <DownloadIcon />}
      {label}
    </Button>
  )
}
