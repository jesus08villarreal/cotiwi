"use client"

import { useEffect, useMemo, useState } from "react"
import dynamic from "next/dynamic"
import { Button } from "@/components/ui/button"
import { buildQuotePdfPreview } from "@/components/pdf/quote-pdf-file"
import type { Quote, QuoteItem, QuoteTemplateId } from "@/lib/quotes/types"
import { cn } from "cn"

const PdfSheet = dynamic(
  () => import("@/components/pdf/pdf-sheet").then((mod) => mod.PdfSheet),
  { ssr: false }
)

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
  const [clean, setClean] = useState(false)
  const [live, setLive] = useState({ quote, items, businessName, primaryColor, logoUrl, template })
  const [blob, setBlob] = useState<Blob | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLive({ quote, items, businessName, primaryColor, logoUrl, template })
    }, 350)
    return () => window.clearTimeout(timer)
  }, [quote, items, businessName, primaryColor, logoUrl, template])

  const previewQuote = useMemo(
    () => (clean && live.quote.status === "draft" ? { ...live.quote, status: "final" as const } : live.quote),
    [clean, live.quote]
  )

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    void (async () => {
      try {
        const next = await buildQuotePdfPreview({
          quote: previewQuote,
          items: live.items,
          businessName: live.businessName,
          primaryColor: live.primaryColor,
          logoUrl: live.logoUrl,
          template: live.template,
        })
        if (!cancelled) {
          setBlob(next)
          setLoading(false)
        }
      } catch (caught) {
        if (!cancelled) {
          setBlob(null)
          setLoading(false)
          setError(caught instanceof Error ? caught.message : "No se pudo generar el preview")
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [previewQuote, live, tick])

  return (
    <div className={cn("space-y-2", className)}>
      {compact ? null : (
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">Así se ve el PDF</p>
          {live.quote.status === "draft" ? (
            <Button type="button" variant="ghost" className="min-h-11" onClick={() => setClean((value) => !value)}>
              {clean ? "Ver marca BORRADOR" : "Ver limpio"}
            </Button>
          ) : null}
        </div>
      )}
      <PdfSheet
        blob={blob}
        compact={compact}
        loading={loading}
        error={error}
        onRetry={() => setTick((value) => value + 1)}
      />
    </div>
  )
}
