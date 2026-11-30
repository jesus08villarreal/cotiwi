"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { loadPdfDocument, releasePdfDocument } from "@/lib/pdf/pdfjs-client"
import { cn } from "cn"

type Props = {
  blob: Blob | null
  compact?: boolean
  loading?: boolean
  error?: string | null
  onRetry?: () => void
}

const A4_RATIO = "210 / 297"

export function PdfSheet({ blob, compact = false, loading = false, error = null, onRetry }: Props) {
  const pdfRef = useRef<PDFDocumentProxy | null>(null)
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
  const [pdfError, setPdfError] = useState<string | null>(null)

  function replacePdf(next: PDFDocumentProxy | null) {
    const current = pdfRef.current
    if (current && current !== next) void releasePdfDocument(current)
    pdfRef.current = next
    setPdf(next)
  }

  useEffect(() => {
    if (!blob) {
      replacePdf(null)
      setPdfError(null)
      return
    }
    let cancelled = false
    setPdfError(null)
    void (async () => {
      try {
        const doc = await loadPdfDocument(blob)
        if (cancelled) {
          await releasePdfDocument(doc)
          return
        }
        replacePdf(doc)
      } catch (caught) {
        if (!cancelled) {
          console.error(caught)
          setPdfError("No se pudo mostrar el PDF")
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [blob])

  useEffect(() => {
    return () => {
      void releasePdfDocument(pdfRef.current)
      pdfRef.current = null
    }
  }, [])

  const pageCount = pdf ? (compact ? 1 : pdf.numPages) : 1
  const shownError = error ?? pdfError
  const busy = !pdf && !shownError && (loading || Boolean(blob))

  return (
    <div className="w-full">
      {shownError ? (
        <div className="flex aspect-[210/297] w-full flex-col items-center justify-center gap-3 bg-white px-4 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-sm text-muted-foreground">{shownError}</p>
          {onRetry ? (
            <Button type="button" variant="outline" className="min-h-11" onClick={onRetry}>
              Reintentar
            </Button>
          ) : null}
        </div>
      ) : (
        <div className={cn("flex flex-col gap-3", compact && "gap-0")}>
          {Array.from({ length: pageCount }, (_, index) => (
            <PdfPage
              key={pdf ? `p-${index + 1}-${pdf.fingerprints[0] ?? "doc"}` : `placeholder-${index}`}
              pdf={pdf}
              pageNumber={index + 1}
              compact={compact}
              busy={busy}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function PdfPage({
  pdf,
  pageNumber,
  compact,
  busy,
}: {
  pdf: PDFDocumentProxy | null
  pageNumber: number
  compact: boolean
  busy: boolean
}) {
  const articleRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ratio, setRatio] = useState(A4_RATIO)

  useLayoutEffect(() => {
    const article = articleRef.current
    const canvas = canvasRef.current
    if (!pdf || !article || !canvas) return

    let cancelled = false
    let renderTask: RenderTask | null = null
    let lastWidth = 0
    const observer = new ResizeObserver(() => {
      void paint()
    })
    observer.observe(article)

    async function paint() {
      if (!article || !canvas || !pdf) return
      const cssWidth = Math.round(article.getBoundingClientRect().width)
      if (cssWidth <= 0 || cssWidth === lastWidth) return
      lastWidth = cssWidth
      const page = await pdf.getPage(pageNumber)
      if (cancelled) return
      const unscaled = page.getViewport({ scale: 1 })
      const nextRatio = `${unscaled.width} / ${unscaled.height}`
      setRatio((current) => (current === nextRatio ? current : nextRatio))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const viewport = page.getViewport({ scale: (cssWidth * dpr) / unscaled.width })
      canvas.width = Math.max(1, Math.floor(viewport.width))
      canvas.height = Math.max(1, Math.floor(viewport.height))
      renderTask?.cancel()
      renderTask = page.render({ canvas, viewport, background: "#ffffff" })
      try {
        await renderTask.promise
        if (!cancelled) article.dataset.pdfReady = "true"
      } catch {
        /* cancelled or superseded */
      }
    }

    void paint()
    return () => {
      cancelled = true
      observer.disconnect()
      renderTask?.cancel()
    }
  }, [pdf, pageNumber])

  return (
    <article
      ref={articleRef}
      aria-label={`Página ${pageNumber} del PDF`}
      className={cn(
        "relative w-full overflow-hidden bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06),0_18px_40px_rgba(15,23,42,0.14)] ring-1 ring-slate-300/70",
        compact && "max-h-36"
      )}
      style={{ aspectRatio: ratio }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 block size-full" />
      {busy ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white text-sm text-muted-foreground">
          <Spinner className="size-6 text-teal-800" />
          Generando PDF…
        </div>
      ) : null}
    </article>
  )
}
