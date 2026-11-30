"use client"

import { useEffect, useRef, useState } from "react"
import { DownloadIcon, Share2Icon, SendIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { markPdfDownloaded } from "@/lib/getting-started"
import { isShareAbort } from "@/lib/quotes/share"
import {
  buildQuotePdf,
  sendBuiltQuotePdf,
  triggerPdfDownload,
  type BuiltQuotePdf,
  type QuotePdfInput,
} from "@/components/pdf/quote-pdf-file"
import type { Quote, QuoteItem, QuoteTemplateId } from "@/lib/quotes/types"

export type { QuotePdfInput }

export async function downloadQuotePdf(input: QuotePdfInput) {
  const built = await buildQuotePdf(input)
  triggerPdfDownload(built.blob, built.filename)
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
  const [built, setBuilt] = useState<BuiltQuotePdf | null>(null)
  const [preparing, setPreparing] = useState(false)
  const [prepareError, setPrepareError] = useState<string | null>(null)
  const [retry, setRetry] = useState(0)
  const inputRef = useRef<QuotePdfInput>({ quote, items, businessName, primaryColor, logoUrl, template })
  inputRef.current = { quote, items, businessName, primaryColor, logoUrl, template }

  useEffect(() => {
    if (!open) {
      setBuilt(null)
      setPreparing(false)
      setPrepareError(null)
      setBusy(null)
      return
    }
    let cancelled = false
    setPreparing(true)
    setPrepareError(null)
    setBuilt(null)
    void buildQuotePdf(inputRef.current)
      .then((next) => {
        if (cancelled) return
        setBuilt(next)
        setPreparing(false)
      })
      .catch((error) => {
        if (cancelled) return
        setPrepareError(error instanceof Error ? error.message : "No se pudo preparar el PDF")
        setPreparing(false)
      })
    return () => {
      cancelled = true
    }
  }, [open, retry])

  async function onSave() {
    if (!built) return
    setBusy("save")
    try {
      triggerPdfDownload(built.blob, built.filename)
      markPdfDownloaded()
      toast.success("PDF guardado")
      onOpenChange(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar el PDF")
    } finally {
      setBusy(null)
    }
  }

  async function onSend() {
    if (!built) return
    setBusy("send")
    try {
      const result = await sendBuiltQuotePdf(built, quote)
      markPdfDownloaded()
      if (result === "whatsapp") {
        toast.success("PDF listo. Si WhatsApp no lo adjunta, usa el archivo que se guardó.")
      } else {
        toast.success("Cotización enviada")
      }
      onOpenChange(false)
    } catch (error) {
      if (isShareAbort(error)) return
      toast.error(error instanceof Error ? error.message : "No se pudo enviar")
    } finally {
      setBusy(null)
    }
  }

  const blocked = Boolean(busy) || preparing || !built

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Compartir {quote.number}</SheetTitle>
          <SheetDescription>
            {preparing
              ? "Preparando el PDF…"
              : prepareError
                ? prepareError
                : "Guarda el PDF en tu dispositivo o envíalo por WhatsApp y otras apps."}
          </SheetDescription>
        </SheetHeader>
        <SheetBody className="grid gap-2">
          {prepareError ? (
            <Button
              type="button"
              variant="outline"
              className="min-h-11 w-full"
              onClick={() => setRetry((value) => value + 1)}
            >
              Reintentar
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            className="min-h-11 w-full"
            pending={busy === "save" || preparing}
            disabled={blocked}
            onClick={() => void onSave()}
          >
            <DownloadIcon />
            Guardar
          </Button>
          <Button
            type="button"
            className="min-h-11 w-full"
            pending={busy === "send" || preparing}
            disabled={blocked}
            onClick={() => void onSend()}
          >
            <SendIcon />
            Enviar
          </Button>
        </SheetBody>
      </SheetContent>
    </Sheet>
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
