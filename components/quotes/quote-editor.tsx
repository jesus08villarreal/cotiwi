"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ArchiveIcon, CheckIcon, CopyIcon, MoreHorizontalIcon, PaletteIcon, SaveIcon, Share2Icon, Trash2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { CatalogTrigger, ChoiceRow, ChoiceSheet } from "@/components/quotes/catalog-sheet"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { ClientFields, type ClientFieldsHandle } from "@/components/quotes/client-fields"
import { QuoteFlowStepper } from "@/components/quotes/quote-flow-stepper"
import { ItemsTable } from "@/components/quotes/items-table"
import { TotalsPanel } from "@/components/quotes/totals-panel"
import { TaxRateBar } from "@/components/quotes/tax-rate-bar"
import { AiSuggestButton, type AcceptedSuggestItem } from "@/components/quotes/ai-suggest-button"
import { PhotoListButton } from "@/components/quotes/photo-list-button"
import { listProducts, type Product } from "@/lib/products"
import { APP_REFRESH_EVENT, refreshApp } from "@/lib/refresh-app"
import { DecimalInput } from "@/components/quotes/decimal-input"
import { QuotePdfPreview } from "@/components/pdf/quote-pdf-preview"
import { QuotePdfShareSheet } from "@/components/pdf/quote-pdf-download"
import { TemplatePicker } from "@/components/onboarding/template-picker"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { createClient } from "@/lib/supabase/client"
import { calculateTotals, canMarkFinal, lineTotal, printableItems } from "@/lib/quotes/calculations"
import { duplicateQuote } from "@/lib/quotes/duplicate"
import { cancelDiscardEmptyQuote, isAbandonedDraft, scheduleDiscardEmptyQuote } from "@/lib/quotes/empty-draft"
import { useRegisterEmptyDraftEditor } from "@/components/quotes/empty-draft-editor"
import { DEFAULT_QUOTE_NOTES } from "@/lib/onboarding"
import {
  blankQuoteItem,
  canOpenQuoteFlowStep,
  hasClientName,
  hasFlowItems,
  initialQuoteFlowStep,
  quoteNeedsBlankItem,
  type QuoteFlowStep,
} from "@/lib/quotes/flow"
import { quoteStepDelay, scrollQuoteToTop } from "@/lib/quotes/motion"
import { STATUS_LABEL } from "@/lib/quotes/status"
import { PendingLabel, Spinner } from "@/components/ui/spinner"
import type {
  Quote,
  QuoteItem,
  QuoteStatus,
  QuoteTemplateId,
} from "@/lib/quotes/types"

type SaveState = "idle" | "saving" | "saved" | "error"

type Props = {
  initialQuote: Quote
  initialItems: QuoteItem[]
  businessName: string
  primaryColor: string
  logoUrl: string | null
  template?: QuoteTemplateId
  initialShareOpen?: boolean
}

export function QuoteEditor({
  initialQuote,
  initialItems,
  businessName,
  primaryColor,
  logoUrl,
  template: initialTemplate = "classic",
  initialShareOpen = false,
}: Props) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const [quote, setQuote] = useState(initialQuote)
  const [items, setItems] = useState(initialItems)
  const [saveState, setSaveState] = useState<SaveState>("saved")
  const [shareOpen, setShareOpen] = useState(initialShareOpen)
  const [step, setStep] = useState<QuoteFlowStep>(() =>
    initialQuoteFlowStep({
      clientName: initialQuote.client_name,
      items: initialItems,
      openPdf: initialShareOpen,
    })
  )
  const clientFieldsRef = useRef<ClientFieldsHandle>(null)
  const [template, setTemplate] = useState<QuoteTemplateId>(initialTemplate)
  const [seenTemplate, setSeenTemplate] = useState(initialTemplate)
  const [seenQuote, setSeenQuote] = useState(initialQuote)
  const [extrasOpen, setExtrasOpen] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [confirmDuplicate, setConfirmDuplicate] = useState(false)
  const [duplicating, setDuplicating] = useState(false)
  const [markingFinal, setMarkingFinal] = useState(false)
  const [styleOpen, setStyleOpen] = useState(false)
  const [savingTemplate, setSavingTemplate] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [advancing, setAdvancing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [confirmFinal, setConfirmFinal] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [discountOpen, setDiscountOpen] = useState(false)
  const stepTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const saving = useRef(false)
  const quoteRef = useRef(quote)
  const itemsRef = useRef(items)
  const saveStateRef = useRef<SaveState>("saved")
  const persistLock = useRef(Promise.resolve())
  const persistRef = useRef<() => Promise<boolean>>(async () => true)
  if (initialTemplate !== seenTemplate) {
    setSeenTemplate(initialTemplate)
    setTemplate(initialTemplate)
  }
  if (initialQuote !== seenQuote) {
    setSeenQuote(initialQuote)
    if (saveStateRef.current === "saved") {
      const current = quoteRef.current
      if (
        current.client_id !== initialQuote.client_id ||
        current.client_name !== initialQuote.client_name ||
        current.client_email !== initialQuote.client_email ||
        current.client_company !== initialQuote.client_company
      ) {
        const next = {
          ...current,
          client_id: initialQuote.client_id,
          client_name: initialQuote.client_name,
          client_email: initialQuote.client_email,
          client_company: initialQuote.client_company,
        }
        quoteRef.current = next
        setQuote(next)
      }
    }
  }

  useEffect(() => {
    quoteRef.current = quote
    itemsRef.current = items
  }, [quote, items])

  useEffect(() => {
    return () => {
      if (stepTimer.current) clearTimeout(stepTimer.current)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadCatalog(silent = false) {
      if (!silent) setLoadingProducts(true)
      try {
        const rows = await listProducts(supabase, initialQuote.company_id)
        if (!cancelled) setProducts(rows)
      } catch (error: unknown) {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : "No se pudieron cargar los productos")
        }
      } finally {
        if (!cancelled) setLoadingProducts(false)
      }
    }
    void loadCatalog()
    function onRefresh() {
      void loadCatalog(true)
    }
    function onVisibility() {
      if (document.visibilityState === "visible") void loadCatalog(true)
    }
    window.addEventListener(APP_REFRESH_EVENT, onRefresh)
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      cancelled = true
      window.removeEventListener(APP_REFRESH_EVENT, onRefresh)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [initialQuote.company_id, supabase])

  const totals = useMemo(
    () =>
      calculateTotals(items, quote.discount_type, quote.discount_value, quote.tax_rate),
    [items, quote.discount_type, quote.discount_value, quote.tax_rate]
  )

  const liveQuote = useMemo(() => ({ ...quote, ...totals }), [quote, totals])

  const persist = useCallback(async (): Promise<boolean> => {
    const run = async () => {
      saving.current = true
      saveStateRef.current = "saving"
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
          client_id: currentQuote.client_id,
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
        saveStateRef.current = "error"
        setSaveState("error")
        toast.error("No se pudo guardar la cotización")
        return false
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
          saveStateRef.current = "error"
          setSaveState("error")
          toast.error("No se pudieron guardar los conceptos")
          return false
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
      saveStateRef.current = "saved"
      setSaveState("saved")
      void refreshApp(() => router.refresh())
      return true
    }

    const queued = persistLock.current.then(run, run)
    persistLock.current = queued.then(
      () => undefined,
      () => undefined
    )
    return queued
  }, [router, supabase])

  useEffect(() => {
    persistRef.current = persist
  }, [persist])

  const flushSave = useCallback(async () => {
    if (timer.current) {
      clearTimeout(timer.current)
      timer.current = null
    }
    return persistRef.current()
  }, [])

  function scheduleSave() {
    saveStateRef.current = "idle"
    setSaveState("idle")
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      void persist()
    }, 800)
  }

  function patchQuote(patch: Partial<Quote>) {
    setQuote((current) => {
      const next = { ...current, ...patch }
      quoteRef.current = next
      return next
    })
    scheduleSave()
  }

  function replaceItems(next: QuoteItem[]) {
    const withQuoteId = next.map((item) => ({ ...item, quote_id: quote.id }))
    itemsRef.current = withQuoteId
    setItems(withQuoteId)
    scheduleSave()
  }

  function ensureItems() {
    if (quoteNeedsBlankItem(itemsRef.current)) {
      replaceItems([blankQuoteItem(quote.id)])
    }
  }

  function showStep(next: QuoteFlowStep) {
    if (stepTimer.current) {
      clearTimeout(stepTimer.current)
      stepTimer.current = null
    }
    if (next === "items") ensureItems()
    setStep(next)
    scrollQuoteToTop()
  }

  function requestStep(next: QuoteFlowStep) {
    if (!canOpenQuoteFlowStep(next, quoteRef.current.client_name, itemsRef.current)) return
    showStep(next)
  }

  async function goNext() {
    if (advancing) return
    setAdvancing(true)
    try {
      if (step === "client") {
        const ok =
          (await clientFieldsRef.current?.commit()) ?? hasClientName(quoteRef.current.client_name)
        if (!ok) return
        await flushSave()
        showStep("items")
        return
      }
      if (step === "items") {
        if (!hasFlowItems(itemsRef.current)) {
          toast.error("Agrega al menos un concepto")
          return
        }
        await flushSave()
        showStep("pdf")
        return
      }
      setShareOpen(true)
    } finally {
      setAdvancing(false)
    }
  }

  function afterClientCommitted() {
    if (stepTimer.current) clearTimeout(stepTimer.current)
    stepTimer.current = setTimeout(() => {
      stepTimer.current = null
      showStep("items")
      void flushSave()
    }, quoteStepDelay())
  }

  function setTaxRate(tax_rate: number) {
    patchQuote({ tax_rate })
  }

  function applySuggestions(suggested: AcceptedSuggestItem[]) {
    const now = new Date().toISOString()
    const current = itemsRef.current.filter(
      (item) => item.concept.trim() || item.unit_price > 0 || Boolean(item.description?.trim())
    )
    const extra: QuoteItem[] = suggested.map((item, index) => ({
      id: crypto.randomUUID(),
      quote_id: quote.id,
      position: current.length + index,
      concept: item.concept,
      description: item.description || null,
      quantity: item.quantity || 1,
      unit_price: item.unit_price,
      line_total: lineTotal(item.quantity || 1, item.unit_price),
      created_at: now,
      updated_at: now,
    }))
    replaceItems([...current, ...extra])
  }

  function requestStatus(status: QuoteStatus) {
    if (status === "final") {
      askMarkFinal()
      return
    }
    patchQuote({ status })
  }

  function askMarkFinal() {
    setMoreOpen(false)
    if (!canMarkFinal(quoteRef.current.client_name, itemsRef.current)) {
      toast.error("Para marcar como final, agrega el cliente y al menos un concepto con importe.")
      return
    }
    setConfirmFinal(true)
  }

  async function markFinal() {
    if (!canMarkFinal(quoteRef.current.client_name, itemsRef.current)) {
      toast.error("Para marcar como final, agrega el cliente y al menos un concepto con importe.")
      return
    }
    setMarkingFinal(true)
    setQuote((current) => {
      const next = { ...current, status: "final" as const }
      quoteRef.current = next
      return next
    })
    const ok = await flushSave()
    setMarkingFinal(false)
    if (ok) toast.success("Cotización marcada como final")
  }

  async function onDuplicate() {
    setDuplicating(true)
    const ok = await flushSave()
    if (!ok) {
      setDuplicating(false)
      return
    }
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setDuplicating(false)
      return
    }
    try {
      const copy = await duplicateQuote(supabase, quoteRef.current, itemsRef.current, user.id)
      toast.success(`Duplicada como ${copy.number}. La copia es borrador.`)
      router.push(`/app/quotes/${copy.id}`)
    } catch (error) {
      setDuplicating(false)
      toast.error(error instanceof Error ? error.message : "No se pudo duplicar")
    }
  }

  async function onDeleteQuote() {
    setDeleting(true)
    cancelDiscardEmptyQuote(quote.id)
    const { error } = await supabase.from("quotes").delete().eq("id", quote.id)
    if (error) {
      setDeleting(false)
      toast.error(error.message)
      return
    }
    toast.success("Cotización eliminada")
    router.replace("/app")
    await refreshApp(() => router.refresh())
  }

  async function onTemplate(id: QuoteTemplateId) {
    const previous = template
    setTemplate(id)
    setSavingTemplate(true)
    const { error } = await supabase
      .from("brand_settings")
      .update({ quote_template: id })
      .eq("company_id", quote.company_id)
    setSavingTemplate(false)
    if (error) {
      setTemplate(previous)
      toast.error("No se pudo guardar la plantilla")
      return
    }
    await refreshApp(() => router.refresh())
  }

  useEffect(() => {
    function flush() {
      if (timer.current) {
        clearTimeout(timer.current)
        timer.current = null
        void persistRef.current()
        return
      }
      if (saveStateRef.current === "idle" || saveStateRef.current === "saving") {
        void persistRef.current()
      }
    }
    function onVisibility() {
      if (document.visibilityState === "hidden") flush()
    }
    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (saveStateRef.current === "idle" || saveStateRef.current === "saving") {
        flush()
        event.preventDefault()
        event.returnValue = ""
      }
    }
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault()
        void flushSave()
      }
    }
    document.addEventListener("visibilitychange", onVisibility)
    window.addEventListener("pagehide", flush)
    window.addEventListener("beforeunload", onBeforeUnload)
    window.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("visibilitychange", onVisibility)
      window.removeEventListener("pagehide", flush)
      window.removeEventListener("beforeunload", onBeforeUnload)
      window.removeEventListener("keydown", onKey)
      flush()
    }
  }, [flushSave])

  const emptyDraft = useMemo(
    () => isAbandonedDraft(quote, items, DEFAULT_QUOTE_NOTES),
    [quote, items]
  )
  useRegisterEmptyDraftEditor(quote.id, emptyDraft)

  useEffect(() => {
    cancelDiscardEmptyQuote(initialQuote.id)
    return () => {
      if (isAbandonedDraft(quoteRef.current, itemsRef.current, DEFAULT_QUOTE_NOTES)) {
        scheduleDiscardEmptyQuote(initialQuote.id, () => {
          void supabase.from("quotes").delete().eq("id", initialQuote.id)
        })
      }
    }
  }, [initialQuote.id, supabase])

  const billedItems = useMemo(() => printableItems(items), [items])

  const saveLabel =
    saveState === "error"
      ? "No se guardó"
      : saveState === "idle"
        ? "Sin guardar"
        : saveState === "saving"
          ? "Guardando…"
          : quote.status === "draft"
            ? "Borrador guardado"
            : "Guardado"

  const suggestSlot = (
    <>
      <AiSuggestButton
        brief={quote.ai_brief ?? ""}
        quoteId={quote.id}
        companyId={quote.company_id}
        userId={quote.user_id}
        products={products}
        onBriefChange={(ai_brief) => patchQuote({ ai_brief })}
        onProductsChange={setProducts}
        onItems={applySuggestions}
        variant="outline"
        className="min-h-11 flex-1 whitespace-normal text-center"
      />
      <PhotoListButton
        quoteId={quote.id}
        companyId={quote.company_id}
        userId={quote.user_id}
        products={products}
        onProductsChange={setProducts}
        onItems={applySuggestions}
        variant="outline"
        className="min-h-11 flex-1 whitespace-normal text-center"
      />
    </>
  )

  const extras = (
    <div className="rounded-2xl bg-white ring-1 ring-foreground/10">
      <button
        type="button"
        className="flex min-h-11 w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-medium"
        onClick={() => setExtrasOpen((open) => !open)}
        aria-expanded={extrasOpen}
      >
        Descuento y notas
        <span className="text-xs font-normal text-muted-foreground">{extrasOpen ? "Cerrar" : "Opcional"}</span>
      </button>
      {extrasOpen ? (
        <div className="space-y-4 border-t px-4 py-3">
          <div className="space-y-1.5">
            <Label htmlFor="tax_rate">Otra tasa de IVA (%)</Label>
            <DecimalInput
              id="tax_rate"
              className="w-28"
              value={quote.tax_rate}
              onCommit={(tax_rate) => setTaxRate(Math.min(100, Math.max(0, tax_rate)))}
              aria-label="IVA %"
            />
            <p className="text-xs text-muted-foreground">16 %, 8 % y 0 % están junto al total.</p>
          </div>
          {quote.discount_type === "none" ? (
            <Button
              type="button"
              variant="ghost"
              className="px-0 text-primary"
              onClick={() => patchQuote({ discount_type: "percent", discount_value: 0 })}
            >
              Aplicar descuento
            </Button>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Descuento</Label>
                <CatalogTrigger
                  label={
                    quote.discount_type === "amount"
                      ? "Monto (MXN)"
                      : quote.discount_type === "percent"
                        ? "Porcentaje (%)"
                        : "Quitar descuento"
                  }
                  empty="Tipo de descuento"
                  open={discountOpen}
                  onOpen={() => setDiscountOpen(true)}
                  className="h-11 text-base"
                  aria-label="Tipo de descuento"
                />
                <ChoiceSheet open={discountOpen} onOpenChange={setDiscountOpen} title="Descuento">
                  <ChoiceRow
                    selected={quote.discount_type === "percent"}
                    onClick={() => {
                      patchQuote({ discount_type: "percent" })
                      setDiscountOpen(false)
                    }}
                  >
                    Porcentaje (%)
                  </ChoiceRow>
                  <ChoiceRow
                    selected={quote.discount_type === "amount"}
                    onClick={() => {
                      patchQuote({ discount_type: "amount" })
                      setDiscountOpen(false)
                    }}
                  >
                    Monto (MXN)
                  </ChoiceRow>
                  <ChoiceRow
                    onClick={() => {
                      patchQuote({ discount_type: "none", discount_value: 0 })
                      setDiscountOpen(false)
                    }}
                  >
                    Quitar descuento
                  </ChoiceRow>
                </ChoiceSheet>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="discount_value">
                  {quote.discount_type === "amount" ? "Monto (MXN)" : "Porcentaje (%)"}
                </Label>
                <DecimalInput
                  id="discount_value"
                  blankWhenZero
                  value={quote.discount_value}
                  onCommit={(discount_value) => patchQuote({ discount_value })}
                />
              </div>
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="valid_until">Vigencia</Label>
            <Input
              id="valid_until"
              type="date"
              value={quote.valid_until ?? ""}
              onChange={(event) => patchQuote({ valid_until: event.target.value || null })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="notes">Notas y condiciones</Label>
            <Textarea
              id="notes"
              value={quote.notes ?? ""}
              onChange={(event) => patchQuote({ notes: event.target.value })}
              placeholder="Anticipo, garantía, vigencia…"
              rows={4}
            />
          </div>
        </div>
      ) : null}
    </div>
  )

  const preview = (
    <QuotePdfPreview
      quote={liveQuote}
      items={billedItems}
      businessName={businessName}
      primaryColor={primaryColor}
      logoUrl={logoUrl}
      template={template}
    />
  )

  const badgeVariant =
    quote.status === "final" ? "default" : quote.status === "archived" ? "outline" : "secondary"

  const nextLabel = step === "client" ? "Siguiente" : step === "items" ? "Ver PDF" : "Compartir"

  const moreMenu = (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="size-11"
        aria-label="Más acciones"
        aria-haspopup="dialog"
        aria-expanded={moreOpen}
        onClick={() => setMoreOpen(true)}
      >
        <MoreHorizontalIcon />
      </Button>
      <ChoiceSheet open={moreOpen} onOpenChange={setMoreOpen} title="Acciones">
        {quote.status !== "final" ? (
          <ChoiceRow onClick={askMarkFinal}>
            <span className="flex items-center gap-2">
              <CheckIcon className="size-4" />
              Marcar como final
            </span>
          </ChoiceRow>
        ) : null}
        <ChoiceRow selected={quote.status === "draft"} onClick={() => { requestStatus("draft"); setMoreOpen(false) }}>
          Borrador
        </ChoiceRow>
        <ChoiceRow
          selected={quote.status === "archived"}
          onClick={() => {
            requestStatus("archived")
            setMoreOpen(false)
          }}
        >
          <span className="flex items-center gap-2">
            <ArchiveIcon className="size-4" />
            Archivar
          </span>
        </ChoiceRow>
        <ChoiceRow
          onClick={() => {
            setMoreOpen(false)
            setConfirmDuplicate(true)
          }}
        >
          <span className="flex items-center gap-2">
            <CopyIcon className="size-4" />
            Duplicar
          </span>
        </ChoiceRow>
        <ChoiceRow
          onClick={() => {
            setMoreOpen(false)
            void flushSave()
          }}
        >
          <span className="flex items-center gap-2">
            <SaveIcon className="size-4" />
            Guardar ahora
          </span>
        </ChoiceRow>
        <ChoiceRow
          onClick={() => {
            setMoreOpen(false)
            setStyleOpen(true)
          }}
        >
          <span className="flex items-center gap-2">
            <PaletteIcon className="size-4" />
            Cambiar estilo
          </span>
        </ChoiceRow>
        <ChoiceRow
          destructive
          onClick={() => {
            setMoreOpen(false)
            setConfirmDelete(true)
          }}
        >
          <span className="flex items-center gap-2">
            <Trash2Icon className="size-4" />
            Eliminar
          </span>
        </ChoiceRow>
      </ChoiceSheet>
    </>
  )

  return (
    <div className="space-y-4 pb-36">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Cotización</p>
            <h1 className="truncate text-2xl font-semibold tracking-tight">{quote.number}</h1>
            <span
              className={
                saveState === "error"
                  ? "mt-1 inline-flex min-h-8 items-center gap-1.5 rounded-full bg-destructive/10 px-2.5 text-xs font-medium text-destructive"
                  : saveState === "idle" || saveState === "saving"
                    ? "mt-1 inline-flex min-h-8 items-center gap-1.5 rounded-full bg-muted px-2.5 text-xs font-medium"
                    : "mt-1 inline-flex min-h-8 items-center gap-1.5 text-xs font-medium text-muted-foreground"
              }
            >
              {saveState === "idle" || saveState === "saving" ? <Spinner className="size-3.5" /> : null}
              {saveLabel}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Badge key={quote.status} variant={badgeVariant} className="h-7 px-2.5 quote-step-in">
              {STATUS_LABEL[quote.status]}
            </Badge>
            <div className="hidden lg:flex lg:items-center lg:gap-2">
              {quote.status !== "final" ? (
                <Button type="button" variant="secondary" pending={markingFinal} onClick={askMarkFinal}>
                  Marcar como final
                </Button>
              ) : null}
              <Button type="button" variant="outline" onClick={() => setShareOpen(true)}>
                <Share2Icon />
                Compartir
              </Button>
            </div>
            {moreMenu}
          </div>
        </div>

        <QuoteFlowStepper
          step={step}
          canOpen={(next) => canOpenQuoteFlowStep(next, quote.client_name, items)}
          onChange={requestStep}
        />
      </div>

      {step === "client" ? (
        <div key="client" className="quote-step-in mx-auto w-full max-w-lg space-y-3">
          <h2 className="text-[1.65rem] font-semibold leading-tight tracking-tight">¿A quién se la mandas?</h2>
          <ClientFields
            ref={clientFieldsRef}
            quote={quote}
            onChange={patchQuote}
            onCommitted={afterClientCommitted}
          />
        </div>
      ) : null}

      {step === "items" ? (
        <div key="items" className="quote-step-in grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
          <div className="space-y-4">
            {quote.client_name.trim() ? (
              <p className="truncate text-base text-muted-foreground">Para {quote.client_name}</p>
            ) : null}
            <ItemsTable
              items={items}
              companyId={quote.company_id}
              userId={quote.user_id}
              products={products}
              loadingProducts={loadingProducts}
              onProductsChange={setProducts}
              onChange={replaceItems}
              variant="simple"
              hideTitle
              suggestSlot={suggestSlot}
            />
            {extras}
            {liveQuote.subtotal > 0 || liveQuote.discount_amount > 0 ? (
              <TotalsPanel quote={liveQuote} />
            ) : null}
          </div>
          <div className="sticky top-20 hidden max-h-[calc(100dvh-5.5rem)] overflow-x-hidden overflow-y-auto lg:block">
            {preview}
          </div>
        </div>
      ) : null}

      {step === "pdf" ? (
        <div key="pdf" className="quote-step-in">
          {preview}
        </div>
      ) : null}

      <div
        data-editor-footer
        className="fixed inset-x-0 bottom-0 z-30 border-t bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] [[data-keyboard]_&]:hidden"
      >
        {step !== "client" ? (
          <div className="mb-2 px-0.5">
            <TaxRateBar taxRate={quote.tax_rate} total={liveQuote.total} onChange={setTaxRate} />
          </div>
        ) : null}
        <Button type="button" className="w-full min-h-11" pending={advancing} onClick={() => void goNext()}>
          {step === "pdf" ? <Share2Icon /> : null}
          {nextLabel}
        </Button>
      </div>

      <QuotePdfShareSheet
        open={shareOpen}
        onOpenChange={setShareOpen}
        quote={liveQuote}
        items={billedItems}
        businessName={businessName}
        primaryColor={primaryColor}
        logoUrl={logoUrl}
        template={template}
      />

      <Dialog open={styleOpen} onOpenChange={setStyleOpen}>
        <DialogContent className="sm:max-w-lg" showCloseButton>
          <DialogHeader>
            <DialogTitle>Cambiar estilo</DialogTitle>
            <DialogDescription>
              Aplica al PDF de este negocio. Las cotizaciones nuevas usarán el mismo estilo.
            </DialogDescription>
          </DialogHeader>
          <PendingLabel pending={savingTemplate}>
            {savingTemplate ? "Guardando estilo…" : "Estilo del negocio"}
          </PendingLabel>
          <TemplatePicker value={template} color={primaryColor} onChange={(id) => void onTemplate(id)} />
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmFinal} onOpenChange={setConfirmFinal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Marcar {quote.number} como final?</AlertDialogTitle>
            <AlertDialogDescription>
              La cotización deja de ser borrador. Puedes duplicarla o volverla a borrador después.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              pending={markingFinal}
              onClick={() => {
                setConfirmFinal(false)
                void markFinal()
              }}
            >
              Sí, marcar final
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmDuplicate} onOpenChange={setConfirmDuplicate}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Duplicar {quote.number}?</AlertDialogTitle>
            <AlertDialogDescription>
              Se crea una copia en borrador con nuevo número. La original no cambia.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              pending={duplicating}
              onClick={() => {
                setConfirmDuplicate(false)
                void onDuplicate()
              }}
            >
              Duplicar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar {quote.number}?</AlertDialogTitle>
            <AlertDialogDescription>
              Se borran los conceptos. El número no se reutilizará.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              pending={deleting}
              onClick={() => {
                setConfirmDelete(false)
                void onDeleteQuote()
              }}
            >
              Sí, borrar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
