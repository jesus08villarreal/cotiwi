"use client"

import { useEffect, useState } from "react"
import { QuotePdfPreview } from "@/components/pdf/quote-pdf-preview"
import { QuotePdfShare } from "@/components/pdf/quote-pdf-download"
import { Button } from "@/components/ui/button"
import { buildDemoPreview } from "@/lib/quotes/preview-quote"
import { QUOTE_TEMPLATES } from "@/lib/quotes/templates"
import type { Quote, QuoteItem, QuoteTemplateId } from "@/lib/quotes/types"

export function PdfPreviewLab() {
  const [template, setTemplate] = useState<QuoteTemplateId>("classic")
  const [asFinal, setAsFinal] = useState(false)
  const [preview, setPreview] = useState<{ quote: Quote; items: QuoteItem[] } | null>(null)

  useEffect(() => {
    setPreview(buildDemoPreview({ status: asFinal ? "final" : "draft" }))
  }, [asFinal])

  return (
    <div className="mx-auto min-h-svh max-w-[390px] bg-slate-100 px-4 py-6">
      <h1 className="text-lg font-semibold">Lab preview PDF</h1>
      <p className="mb-4 text-sm text-muted-foreground">390px · 4 plantillas · BORRADOR vs Final</p>
      <div className="mb-3 flex flex-wrap gap-2">
        {QUOTE_TEMPLATES.map((item) => (
          <Button
            key={item.id}
            type="button"
            variant={template === item.id ? "default" : "outline"}
            className="min-h-11"
            onClick={() => setTemplate(item.id)}
          >
            {item.name}
          </Button>
        ))}
      </div>
      <div className="mb-4 flex gap-2">
        <Button
          type="button"
          variant={!asFinal ? "default" : "outline"}
          className="min-h-11 flex-1"
          onClick={() => setAsFinal(false)}
        >
          Borrador
        </Button>
        <Button
          type="button"
          variant={asFinal ? "default" : "outline"}
          className="min-h-11 flex-1"
          onClick={() => setAsFinal(true)}
        >
          Final
        </Button>
      </div>
      {preview ? (
        <>
          <QuotePdfPreview
            quote={preview.quote}
            items={preview.items}
            businessName="Estudio Norte"
            primaryColor="#0F766E"
            logoUrl={null}
            template={template}
          />
          <div className="sticky bottom-0 z-10 mt-4 bg-slate-100 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
            <QuotePdfShare
              quote={preview.quote}
              items={preview.items}
              businessName="Estudio Norte"
              primaryColor="#0F766E"
              logoUrl={null}
              template={template}
              variant="default"
              className="w-full"
            />
          </div>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">Cargando hoja…</p>
      )}
    </div>
  )
}
