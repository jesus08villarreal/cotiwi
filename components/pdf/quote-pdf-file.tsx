"use client"

import { pdf } from "@react-pdf/renderer"
import { QuotePdfDocument } from "@/components/pdf/quote-pdf-document"
import { logoToDataUrl } from "@/lib/logo-data"
import { quotePdfFilename } from "@/lib/slug"
import { APP_LOGO_PNG } from "@/lib/product"
import { canMarkFinal } from "@/lib/quotes/calculations"
import {
  pdfFileFromBlob,
  quoteShareText,
  sendBuiltQuotePdf,
  triggerPdfDownload,
} from "@/lib/quotes/share"
import { parseQuoteTemplate } from "@/lib/quotes/templates"
import type { Quote, QuoteItem, QuoteTemplateId } from "@/lib/quotes/types"

export {
  canSharePdfFile,
  isShareAbort,
  openWhatsAppShare,
  pdfFileFromBlob,
  quoteShareText,
  quoteWhatsAppUrl,
  sendBuiltQuotePdf,
  triggerPdfDownload,
} from "@/lib/quotes/share"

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

export async function buildQuotePdf(input: QuotePdfInput): Promise<BuiltQuotePdf> {
  if (input.quote.status === "final" && !canMarkFinal(input.quote.client_name, input.items)) {
    throw new Error("Para un PDF final, agrega el cliente y al menos un concepto con importe.")
  }
  const logoSrc = await logoToDataUrl(input.logoUrl)
  const appLogoSrc = await logoToDataUrl(`${window.location.origin}${APP_LOGO_PNG}`)
  const raw = await pdf(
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
  const blob = raw.type === "application/pdf" ? raw : new Blob([raw], { type: "application/pdf" })
  const file = pdfFileFromBlob(blob, filename)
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

export async function saveQuotePdf(input: QuotePdfInput): Promise<void> {
  const built = await buildQuotePdf(input)
  triggerPdfDownload(built.blob, built.filename)
}

export async function sendQuotePdf(input: QuotePdfInput): Promise<"shared" | "whatsapp"> {
  const built = await buildQuotePdf(input)
  return sendBuiltQuotePdf(built, input.quote)
}
