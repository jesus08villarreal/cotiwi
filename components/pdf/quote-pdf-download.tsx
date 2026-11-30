"use client"

import { useState } from "react"
import { DownloadIcon, Loader2Icon, Share2Icon, SendIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { markPdfDownloaded } from "@/lib/getting-started"
import {
  saveQuotePdf,
  sendQuotePdf,
  type QuotePdfInput,
} from "@/components/pdf/quote-pdf-file"
import type { Quote, QuoteItem, QuoteTemplateId } from "@/lib/quotes/types"

export type { QuotePdfInput }

export async function downloadQuotePdf(input: QuotePdfInput) {
  await saveQuotePdf(input)
  markPdfDownloaded()
}

type ShareFields = {
  quote: Quote
  items: QuoteItem[]
  businessName: string
  primaryColor: string
  logoUrl: string | null
  template?: QuoteTemplateId | string | null
}

type ButtonProps = {
  variant?: "default" | "outline" | "ghost"
  size?: "default" | "sm" | "lg" | "icon"
  className?: string
  label?: string
}

export function QuotePdfShareSheet({
  open,
  onOpenChange,
  quote,
  items,
  businessName,
  primaryColor,
  logoUrl,
  template,
}: ShareFields & {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [busy, setBusy] = useState<"save" | "send" | null>(null)
  const input: QuotePdfInput = { quote, items, businessName, primaryColor, logoUrl, template }

  async function onSave() {
    setBusy("save")
    try {
      await downloadQuotePdf(input)
      onOpenChange(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar el PDF")
    } finally {
      setBusy(null)
    }
  }

  async function onSend() {
    setBusy("send")
    try {
      const result = await sendQuotePdf(input)
      markPdfDownloaded()
      if (result === "whatsapp") {
        toast.success("Abriendo WhatsApp. Si no se adjunta el PDF, pulsa Guardar.")
      }
      onOpenChange(false)
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return
      toast.error(error instanceof Error ? error.message : "No se pudo enviar")
    } finally {
      setBusy(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Compartir {quote.number}</DialogTitle>
          <DialogDescription>
            Guarda el PDF en tu dispositivo o envíalo por WhatsApp y otras apps.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-11 w-full"
            disabled={Boolean(busy)}
            onClick={() => void onSave()}
          >
            {busy === "save" ? <Loader2Icon className="animate-spin" /> : <DownloadIcon />}
            Guardar
          </Button>
          <Button
            type="button"
            className="min-h-11 w-full"
            disabled={Boolean(busy)}
            onClick={() => void onSend()}
          >
            {busy === "send" ? <Loader2Icon className="animate-spin" /> : <SendIcon />}
            Enviar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function QuotePdfShare({
  quote,
  items,
  businessName,
  primaryColor,
  logoUrl,
  template,
  variant = "outline",
  size = "default",
  className,
  label = "Compartir",
}: ShareFields & ButtonProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button type="button" variant={variant} size={size} className={className} onClick={() => setOpen(true)}>
        <Share2Icon />
        {label}
      </Button>
      <QuotePdfShareSheet
        open={open}
        onOpenChange={setOpen}
        quote={quote}
        items={items}
        businessName={businessName}
        primaryColor={primaryColor}
        logoUrl={logoUrl}
        template={template}
      />
    </>
  )
}

/** @deprecated Use QuotePdfShare. Kept so existing imports keep working. */
export function QuotePdfDownload(props: ShareFields & ButtonProps) {
  return <QuotePdfShare {...props} />
}
