"use client"

import { pdf } from "@react-pdf/renderer"
import { QuotePdfDocument } from "@/components/pdf/quote-pdf-document"
import { logoToDataUrl } from "@/lib/logo-data"
import { quotePdfFilename } from "@/lib/slug"
import { APP_LOGO_PNG } from "@/lib/product"
import { formatMxn } from "@/lib/money"
import { canMarkFinal } from "@/lib/quotes/calculations"
import { parseQuoteTemplate } from "@/lib/quotes/templates"
import type { Quote, QuoteItem, QuoteTemplateId } from "@/lib/quotes/types"

export type QuotePdfInput = {
  quote: Quote
  items: QuoteItem[]
  businessName: string
  primaryColor: string
  logoUrl: string | null
  template?: QuoteTemplateId | string | null
}

export type BuiltQuotePdf = {
  blob: Blob
  file: File
  filename: string
  text: string
}

export function quoteShareText(quote: Quote): string {
  const client = quote.client_name.trim() || "cliente"
  return `Cotización ${quote.number} para ${client} — Total ${formatMxn(quote.total)}`
}

export function quoteWhatsAppUrl(quote: Quote): string {
  return `https://wa.me/?text=${encodeURIComponent(quoteShareText(quote))}`
}

export async function buildQuotePdf(input: QuotePdfInput): Promise<BuiltQuotePdf> {
  if (input.quote.status === "final" && !canMarkFinal(input.quote.client_name, input.items)) {
    throw new Error("Para un PDF final, agrega el cliente y al menos un ítem con importe.")
  }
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
  const filename = quotePdfFilename(input.quote.number, input.quote.client_name)
  const file = new File([blob], filename, { type: "application/pdf" })
  return { blob, file, filename, text: quoteShareText(input.quote) }
}

export async function buildQuotePdfPreview(input: QuotePdfInput): Promise<Blob> {
  const logoSrc = await logoToDataUrl(input.logoUrl)
  const appLogoSrc = await logoToDataUrl(`${window.location.origin}${APP_LOGO_PNG}`)
  return pdf(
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
}

export function triggerPdfDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export async function saveQuotePdf(input: QuotePdfInput): Promise<void> {
  const built = await buildQuotePdf(input)
  triggerPdfDownload(built.blob, built.filename)
}

export function canSharePdfFile(file: File): boolean {
  return typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })
}

export async function sendQuotePdf(input: QuotePdfInput): Promise<"shared" | "whatsapp"> {
  const built = await buildQuotePdf(input)
  if (typeof navigator.share === "function") {
    try {
      if (canSharePdfFile(built.file)) {
        await navigator.share({
          files: [built.file],
          title: built.filename,
          text: built.text,
        })
        return "shared"
      }
      await navigator.share({ title: built.filename, text: built.text })
      return "shared"
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") throw error
    }
  }
  window.open(quoteWhatsAppUrl(input.quote), "_blank", "noopener,noreferrer")
  return "whatsapp"
}
