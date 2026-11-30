"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ArchiveIcon, CheckIcon, CopyIcon, MoreHorizontalIcon, SaveIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ClientFields } from "@/components/quotes/client-fields"
import { ItemsTable } from "@/components/quotes/items-table"
import { TotalsPanel } from "@/components/quotes/totals-panel"
import { AiSuggestButton } from "@/components/quotes/ai-suggest-button"
import { QuotePreview } from "@/components/pdf/quote-preview"
import { QuotePdfDownload } from "@/components/pdf/quote-pdf-download"
import { createClient } from "@/lib/supabase/client"
import { calculateTotals, canMarkFinal, lineTotal } from "@/lib/quotes/calculations"
import { duplicateQuote } from "@/lib/quotes/duplicate"
import { STATUS_LABEL } from "@/lib/quotes/status"
import type {
  DiscountType,
  Quote,
  QuoteItem,
  QuoteStatus,
  QuoteTemplateId,
  SuggestedItem,
} from "@/lib/quotes/types"

type SaveState = "idle" | "saving" | "saved" | "error"

type Props = {
  initialQuote: Quote
  initialItems: QuoteItem[]
  businessName: string
  primaryColor: string
  logoUrl: string | null
  template?: QuoteTemplateId
}

export function QuoteEditor({
  initialQuote,
  initialItems,
  businessName,
  primaryColor,
  logoUrl,
  template = "classic",
}: Props) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const [quote, setQuote] = useState(initialQuote)
  const [items, setItems] = useState(initialItems)
  const [saveState, setSaveState] = useState<SaveState>("saved")
  const [tab, setTab] = useState("edit")
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const saving = useRef(false)
  const pending = useRef(false)
  const quoteRef = useRef(quote)
  const itemsRef = useRef(items)
  const persistRef = useRef<() => Promise<void>>(async () => {})

  useEffect(() => {
    quoteRef.current = quote
    itemsRef.current = items
  }, [quote, items])

  const totals = useMemo(
    () =>
      calculateTotals(items, quote.discount_type, quote.discount_value, quote.tax_rate),
    [items, quote.discount_type, quote.discount_value, quote.tax_rate]
  )

  const liveQuote = useMemo(() => ({ ...quote, ...totals }), [quote, totals])

  const persist = useCallback(async () => {
    if (saving.current) {
      pending.current = true
      return
    }
    saving.current = true
    setSaveState("saving")
    const currentQuote = quoteRef.current
    const currentItems = itemsRef.current
    const nextTotals = calculateTotals(
      currentItems,
      currentQuote.discount_type,
      currentQuote.discount_value,
      currentQuote.tax_rate
    )

    const { error: quoteError } = await supabase
      .from("quotes")
      .update({
        client_name: currentQuote.client_name,
        client_email: currentQuote.client_email,
        client_company: currentQuote.client_company,
        notes: currentQuote.notes,
        valid_until: currentQuote.valid_until,
        tax_rate: currentQuote.tax_rate,
        discount_type: currentQuote.discount_type,
        discount_value: currentQuote.discount_value,
        status: currentQuote.status,
        ai_brief: currentQuote.ai_brief,
        subtotal: nextTotals.subtotal,
        discount_amount: nextTotals.discount_amount,
        tax_amount: nextTotals.tax_amount,
        total: nextTotals.total,
      })
      .eq("id", currentQuote.id)

    if (quoteError) {
      saving.current = false
      setSaveState("error")
      toast.error("No se pudo guardar la cotización")
      return
    }

    const payload = currentItems.map((item, index) => ({
      id: item.id,
      quote_id: currentQuote.id,
      position: index,
      concept: item.concept,
      description: item.description,
      quantity: item.quantity,
      unit_price: item.unit_price,
      line_total: lineTotal(item.quantity, item.unit_price),
    }))

    if (payload.length > 0) {
      const { error: upsertError } = await supabase.from("quote_items").upsert(payload)
      if (upsertError) {
        saving.current = false
        setSaveState("error")
        toast.error("No se pudieron guardar los ítems")
        return
      }
    }

    const { data: existing } = await supabase
      .from("quote_items")
      .select("id")
      .eq("quote_id", currentQuote.id)

    const keep = new Set(payload.map((item) => item.id))
    const toDelete = (existing ?? []).map((row) => row.id).filter((id) => !keep.has(id))
    if (toDelete.length > 0) {
      await supabase.from("quote_items").delete().in("id", toDelete)
    }

    saving.current = false
    setSaveState("saved")
    if (pending.current) {
      pending.current = false
      void persistRef.current()
    }
  }, [supabase])

  useEffect(() => {
    persistRef.current = persist
  }, [persist])

  function scheduleSave() {
    setSaveState("idle")
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      void persist()
    }, 800)
  }

  function patchQuote(patch: Partial<Quote>) {
    setQuote((current) => ({ ...current, ...patch }))
    scheduleSave()
  }

  function replaceItems(next: QuoteItem[]) {
    const withQuoteId = next.map((item) => ({ ...item, quote_id: quote.id }))
    setItems(withQuoteId)
    scheduleSave()
  }

  function applySuggestions(suggested: SuggestedItem[]) {
    const now = new Date().toISOString()
    const start = items.length
    const extra: QuoteItem[] = suggested.map((item, index) => ({
      id: crypto.randomUUID(),
      quote_id: quote.id,
      position: start + index,
      concept: item.concept,
      description: item.description || null,
      quantity: item.quantity || 1,
      unit_price: 0,
      line_total: 0,
      created_at: now,
      updated_at: now,
    }))
    replaceItems([...items, ...extra])
  }

  async function markFinal() {
    if (!canMarkFinal(quote.client_name, items)) {
      toast.error("Para marcar como final, agrega el cliente y al menos un ítem con importe.")
      return
    }
    patchQuote({ status: "final" })
    toast.success("Cotización marcada como final")
  }

  async function onDuplicate() {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return
    try {
      const copy = await duplicateQuote(supabase, liveQuote, items, user.id)
      toast.success(`Duplicada como ${copy.number}`)
      router.push(`/app/quotes/${copy.id}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo duplicar")
    }
  }

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const saveLabel =
    saveState === "saving"
      ? "Guardando…"
      : saveState === "error"
        ? "Error al guardar"
        : saveState === "saved"
          ? "Guardado"
          : "Cambios pendientes"

  const editor = (
    <div className="space-y-6">
      <ClientFields quote={quote} onChange={patchQuote} />

      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="ai_brief">Describe el trabajo</Label>
          <AiSuggestButton brief={quote.ai_brief ?? ""} quoteId={quote.id} onItems={applySuggestions} />
        </div>
        <Textarea
          id="ai_brief"
          value={quote.ai_brief ?? ""}
          onChange={(event) => patchQuote({ ai_brief: event.target.value })}
          placeholder="Landing page + identidad visual para cafetería en CDMX, incluye 3 revisiones"
          rows={3}
        />
      </div>

      <ItemsTable items={items} onChange={replaceItems} />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="tax_rate">IVA %</Label>
          <Input
            id="tax_rate"
            type="number"
            min={0}
            max={100}
            step="0.01"
            value={quote.tax_rate}
            onChange={(event) => patchQuote({ tax_rate: Number(event.target.value) || 0 })}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Descuento</Label>
          <Select
            value={quote.discount_type}
            onValueChange={(value) => {
              if (value) patchQuote({ discount_type: value as DiscountType })
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Ninguno</SelectItem>
              <SelectItem value="percent">Porcentaje</SelectItem>
              <SelectItem value="amount">Monto MXN</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="discount_value">Valor del descuento</Label>
          <Input
            id="discount_value"
            type="number"
            min={0}
            step="0.01"
            disabled={quote.discount_type === "none"}
            value={quote.discount_value}
            onChange={(event) =>
              patchQuote({ discount_value: Number(event.target.value) || 0 })
            }
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="valid_until">Vigencia</Label>
          <Input
            id="valid_until"
            type="date"
            value={quote.valid_until ?? ""}
            onChange={(event) => patchQuote({ valid_until: event.target.value || null })}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="notes">Notas y condiciones</Label>
          <Textarea
            id="notes"
            value={quote.notes ?? ""}
            onChange={(event) => patchQuote({ notes: event.target.value })}
            placeholder="Forma de pago, alcance, vigencia…"
            rows={4}
          />
        </div>
      </div>

      <TotalsPanel quote={liveQuote} />
    </div>
  )

  const preview = (
    <QuotePreview
      quote={liveQuote}
      items={items}
      businessName={businessName}
      primaryColor={primaryColor}
      logoUrl={logoUrl}
      template={template}
    />
  )

  const badgeVariant =
    quote.status === "final" ? "default" : quote.status === "archived" ? "outline" : "secondary"

  return (
    <div className="space-y-4 pb-24 lg:pb-0">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Cotización</p>
            <h1 className="truncate text-2xl font-semibold tracking-tight">{quote.number}</h1>
            <p className="text-xs text-muted-foreground">{saveLabel}</p>
          </div>

          <div className="hidden flex-wrap items-center gap-2 lg:flex">
          <Select
            value={quote.status}
            onValueChange={(value) => {
              if (value) patchQuote({ status: value as QuoteStatus })
            }}
          >
            <SelectTrigger className="h-11 w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(["draft", "final", "archived"] as QuoteStatus[]).map((status) => (
                <SelectItem key={status} value={status}>
                  {STATUS_LABEL[status]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {quote.status !== "final" ? (
            <Button type="button" variant="secondary" onClick={markFinal}>
              Marcar como final
            </Button>
          ) : null}
          <Button type="button" variant="outline" onClick={onDuplicate}>
            <CopyIcon />
            Duplicar
          </Button>
          <Button type="button" onClick={() => void persist()}>
            Guardar
          </Button>
            <QuotePdfDownload
              quote={liveQuote}
              items={items}
              businessName={businessName}
              primaryColor={primaryColor}
              logoUrl={logoUrl}
              template={template}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-1 lg:hidden">
          <Badge variant={badgeVariant} className="h-7 px-2.5">
            {STATUS_LABEL[quote.status]}
          </Badge>
          {quote.status !== "final" ? (
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="size-11"
              onClick={() => void markFinal()}
              aria-label="Marcar como final"
            >
              <CheckIcon />
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-11"
            onClick={() => void onDuplicate()}
            aria-label="Duplicar"
          >
            <CopyIcon />
          </Button>
          <Button
            type="button"
            size="icon"
            className="size-11"
            onClick={() => void persist()}
            aria-label="Guardar"
          >
            <SaveIcon />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="icon" className="size-11" aria-label="Más acciones" />}
            >
              <MoreHorizontalIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {quote.status !== "final" ? (
                <DropdownMenuItem onClick={() => void markFinal()}>
                  <CheckIcon />
                  Marcar como final
                </DropdownMenuItem>
              ) : null}
              <DropdownMenuItem onClick={() => patchQuote({ status: "draft" })}>
                Borrador
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => patchQuote({ status: "archived" })}>
                <ArchiveIcon />
                Archivar
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => void persist()}>
                <SaveIcon />
                Guardar ahora
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="hidden gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
        {editor}
        <div className="sticky top-20 h-fit">{preview}</div>
      </div>

      <div className="lg:hidden">
        <Tabs
          value={tab}
          onValueChange={(value) => {
            if (typeof value === "string") setTab(value)
          }}
        >
          <TabsList className="h-11 min-h-11 w-full">
            <TabsTrigger value="edit">Editar</TabsTrigger>
            <TabsTrigger value="preview">Vista previa</TabsTrigger>
          </TabsList>
          <TabsContent value="edit" className="pt-4">
            {editor}
          </TabsContent>
          <TabsContent value="preview" className="pt-4">
            {preview}
          </TabsContent>
        </Tabs>
        <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-white p-3 lg:hidden">
          <QuotePdfDownload
            quote={liveQuote}
            items={items}
            businessName={businessName}
            primaryColor={primaryColor}
            logoUrl={logoUrl}
            template={template}
            variant="default"
            className="w-full"
          />
        </div>
      </div>
    </div>
  )
}
