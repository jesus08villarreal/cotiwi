"use client"

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from "react"
import dynamic from "next/dynamic"
import type { DocumentProps } from "@react-pdf/renderer"
import { Button } from "@/components/ui/button"
import { QuotePdfDocument } from "@/components/pdf/quote-pdf-document"
import { logoToDataUrl } from "@/lib/logo-data"
import { APP_LOGO_PNG } from "@/lib/product"
import { parseQuoteTemplate } from "@/lib/quotes/templates"
import type { Quote, QuoteItem, QuoteTemplateId } from "@/lib/quotes/types"
import { cn } from "cn"

const PAGE_W = 794
const PAGE_H = 1123

const QuotePdfViewer = dynamic(
  () => import("@/components/pdf/quote-pdf-viewer").then((mod) => mod.QuotePdfViewer),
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
  const boxRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  const [clean, setClean] = useState(false)
  const [logos, setLogos] = useState<{ logo: string | null; app: string | null } | null>(null)
  const [live, setLive] = useState({ quote, items, businessName, primaryColor, template })

  useLayoutEffect(() => {
    const box = boxRef.current
    if (!box) return

    function measure(target: HTMLDivElement) {
      const width = target.clientWidth
      if (width <= 0) return
      const maxHeight = compact ? 128 : Math.min(window.innerHeight * 0.85, 896)
      setScale(Math.min(width / PAGE_W, maxHeight / PAGE_H))
    }

    const onMeasure = () => measure(box)
    onMeasure()
    const observer = new ResizeObserver(onMeasure)
    observer.observe(box)
    window.addEventListener("resize", onMeasure)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", onMeasure)
    }
  }, [compact])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLive({ quote, items, businessName, primaryColor, template })
    }, 350)
    return () => window.clearTimeout(timer)
  }, [quote, items, businessName, primaryColor, template])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      const logo = await logoToDataUrl(logoUrl)
      const app = await logoToDataUrl(`${window.location.origin}${APP_LOGO_PNG}`)
      if (!cancelled) setLogos({ logo, app })
    })()
    return () => {
      cancelled = true
    }
  }, [logoUrl])

  const previewQuote = useMemo(
    () => (clean && live.quote.status === "draft" ? { ...live.quote, status: "final" as const } : live.quote),
    [clean, live.quote]
  )

  const documentNode = useMemo((): ReactElement<DocumentProps> | null => {
    if (!logos) return null
    return (
      <QuotePdfDocument
        quote={previewQuote}
        items={live.items}
        businessName={live.businessName}
        primaryColor={live.primaryColor}
        logoSrc={logos.logo}
        appLogoSrc={logos.app}
        template={parseQuoteTemplate(live.template)}
      />
    )
  }, [logos, previewQuote, live])

  const fitted = scale > 0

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
      <div
        className={cn(
          "overflow-hidden rounded-xl bg-slate-200/90 p-2 ring-1 ring-foreground/10",
          compact && "max-h-36"
        )}
      >
        <div ref={boxRef} className="w-full">
        <div
          className="relative mx-auto overflow-hidden bg-white shadow-sm"
          style={
            fitted
              ? { width: PAGE_W * scale, height: PAGE_H * scale }
              : { aspectRatio: "210 / 297", width: "100%" }
          }
        >
          {fitted && documentNode ? (
            <div
              className="absolute top-0 left-0 origin-top-left"
              style={{
                width: PAGE_W,
                height: PAGE_H,
                transform: `scale(${scale})`,
              }}
            >
              <QuotePdfViewer document={documentNode} width={PAGE_W} height={PAGE_H} />
            </div>
          ) : (
            <div className="flex h-full min-h-48 items-center justify-center px-4 text-sm text-muted-foreground">
              Generando PDF…
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  )
}
