"use client"

import { useEffect, useRef, useState } from "react"
import { MinusIcon, PlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { buildQuotePdfPreview } from "@/components/pdf/quote-pdf-file"
import type { Quote, QuoteItem, QuoteTemplateId } from "@/lib/quotes/types"
import { cn } from "cn"

const PAGE_W = 794
const PAGE_H = 1123

type Props = {
  quote: Quote
  items: QuoteItem[]
  businessName: string
  primaryColor: string
  logoUrl: string | null
  template?: QuoteTemplateId | string | null
  className?: string
  compact?: boolean
}

export function QuotePdfPreview({
  quote,
  items,
  businessName,
  primaryColor,
  logoUrl,
  template,
  className,
  compact = false,
}: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const el = frameRef.current
    if (!el) return
    function measure() {
      const width = el?.clientWidth ?? 0
      if (width > 0) setFit(width / PAGE_W)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let cancelled = false
    let objectUrl: string | null = null
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const blob = await buildQuotePdfPreview({
            quote,
            items,
            businessName,
            primaryColor,
            logoUrl,
            template,
          })
          if (cancelled) return
          objectUrl = URL.createObjectURL(blob)
          setUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev)
            return objectUrl
          })
          setError(null)
        } catch (err) {
          if (cancelled) return
          setError(err instanceof Error ? err.message : "No se pudo generar la vista previa")
        }
      })()
    }, 280)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [quote, items, businessName, primaryColor, logoUrl, template])

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [url])

  const scale = fit * zoom
  const stageW = PAGE_W * scale
  const stageH = PAGE_H * scale

  return (
    <div className={cn("space-y-2", className)}>
      {compact ? null : (
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">Así se ve el PDF</p>
          <div className="flex gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              onClick={() => setZoom((value) => Math.max(1, Math.round((value - 0.25) * 100) / 100))}
              disabled={zoom <= 1}
              aria-label="Alejar"
            >
              <MinusIcon />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              onClick={() => setZoom((value) => Math.min(2.5, Math.round((value + 0.25) * 100) / 100))}
              aria-label="Acercar"
            >
              <PlusIcon />
            </Button>
          </div>
        </div>
      )}
      <div
        ref={frameRef}
        className={cn(
          "overflow-auto overscroll-contain rounded-xl bg-slate-200/80 ring-1 ring-foreground/10 touch-pan-x touch-pan-y",
          compact ? "max-h-36" : "max-h-[min(80dvh,52rem)]"
        )}
      >
        {error ? (
          <p className="px-4 py-10 text-center text-sm text-destructive">{error}</p>
        ) : url ? (
          <div style={{ width: stageW, height: stageH, overflow: "hidden" }}>
            <iframe
              title={`Vista previa ${quote.number}`}
              src={`${url}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
              width={PAGE_W}
              height={PAGE_H}
              className="border-0 bg-white"
              style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}
            />
          </div>
        ) : (
          <div className="flex min-h-48 items-center justify-center px-4 py-16 text-sm text-muted-foreground">
            Generando PDF…
          </div>
        )}
      </div>
    </div>
  )
}
