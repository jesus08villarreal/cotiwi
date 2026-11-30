import { formatMxn } from "@/lib/money"

export type QuoteShareFields = {
  number: string
  client_name: string
  total: number
}

export type ShareableQuotePdf = {
  blob: Blob
  file: File
  filename: string
  text: string
}

export function quoteShareText(quote: QuoteShareFields): string {
  const client = quote.client_name.trim() || "cliente"
  return `Cotización ${quote.number} para ${client} — Total ${formatMxn(quote.total)}`
}

export function quoteWhatsAppUrl(quote: QuoteShareFields): string {
  return `https://wa.me/?text=${encodeURIComponent(quoteShareText(quote))}`
}

export function pdfFileFromBlob(blob: Blob, filename: string): File {
  const typed =
    blob.type === "application/pdf" ? blob : new Blob([blob], { type: "application/pdf" })
  return new File([typed], filename, { type: "application/pdf", lastModified: Date.now() })
}

export function isShareAbort(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError"
}

export function canSharePdfFile(file: File): boolean {
  if (typeof navigator === "undefined" || typeof navigator.canShare !== "function") return false
  try {
    return navigator.canShare({ files: [file] })
  } catch {
    return false
  }
}

export function triggerPdfDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  anchor.rel = "noopener"
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function openWhatsAppShare(quote: QuoteShareFields) {
  const url = quoteWhatsAppUrl(quote)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.target = "_blank"
  anchor.rel = "noopener noreferrer"
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
}

export async function sendBuiltQuotePdf(
  built: ShareableQuotePdf,
  quote: QuoteShareFields
): Promise<"shared" | "whatsapp"> {
  if (typeof navigator.share === "function" && canSharePdfFile(built.file)) {
    try {
      await navigator.share({
        files: [built.file],
        title: built.filename,
        text: built.text,
      })
      return "shared"
    } catch (error) {
      if (isShareAbort(error)) throw error
    }
  }
  triggerPdfDownload(built.blob, built.filename)
  openWhatsAppShare(quote)
  return "whatsapp"
}
