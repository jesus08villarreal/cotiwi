"use client"

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DecimalInput } from "@/components/quotes/decimal-input"
import { ConceptField } from "@/components/quotes/concept-field"
import { ProductSheet } from "@/components/products/product-picker"
import { Spinner } from "@/components/ui/spinner"
import { createClient } from "@/lib/supabase/client"
import { formatMxn } from "@/lib/money"
import { lineTotal } from "@/lib/quotes/calculations"
import { isBlankQuoteItem } from "@/lib/quotes/flow"
import { saveProduct, shouldSaveNewProduct, upsertProductList, type Product } from "@/lib/products"
import { parseDecimalInput } from "@/lib/quotes/decimal"
import { isSheetReopenLocked, lockSheetReopen, quoteRowDelay, revealQuoteItem } from "@/lib/quotes/motion"
import type { QuoteItem } from "@/lib/quotes/types"
import { cn } from "cn"

type PickerSession = { mode: "add" } | { mode: "edit"; itemId: string }

type Props = {
  items: QuoteItem[]
  companyId: string
  userId: string
  products: Product[]
  loadingProducts?: boolean
  onProductsChange: (products: Product[]) => void
  onChange: (items: QuoteItem[]) => void
  persistProduct?: (input: {
    name: string
    description: string | null
    unit_price: number
  }) => Promise<Product>
  suggestSlot?: ReactNode
  variant?: "full" | "simple"
  hideTitle?: boolean
}

type ItemField = "concept" | "qty" | "price"

function reindex(items: QuoteItem[]): QuoteItem[] {
  return items.map((item, index) => ({ ...item, position: index }))
}

function focusItemField(itemId: string, field: ItemField): boolean {
  const nodes = document.querySelectorAll<HTMLElement>(`[data-item-field="${itemId}:${field}"]`)
  for (const node of nodes) {
    if (node.getClientRects().length > 0) {
      node.focus()
      return true
    }
  }
  return false
}

export function ItemsTable({
  items,
  companyId,
  userId,
  products,
  loadingProducts = false,
  onProductsChange,
  onChange,
  persistProduct,
  suggestSlot,
  variant = "full",
  hideTitle = false,
}: Props) {
  const simple = variant === "simple"
  const supabase = useMemo(() => createClient(), [])
  const sorted = [...items].sort((a, b) => a.position - b.position)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [focusTarget, setFocusTarget] = useState<{ id: string; field: ItemField } | null>(null)
  const [wide, setWide] = useState(false)
  const [leavingIds, setLeavingIds] = useState<string[]>([])
  const [picker, setPicker] = useState<PickerSession | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [pickGuard, setPickGuard] = useState(false)
  const inFlight = useRef(new Set<string>())
  const leaveTimers = useRef(new Map<string, number>())
  const sortedRef = useRef(sorted)
  const pickerRef = useRef(picker)
  const continueAfterClose = useRef(false)
  const appliedSession = useRef(false)
  sortedRef.current = sorted
  pickerRef.current = picker
  const shown = simple ? sorted.filter((item) => !isBlankQuoteItem(item)) : sorted

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)")
    function sync() {
      setWide(mq.matches)
    }
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    if (!focusTarget) return
    const { id, field } = focusTarget
    const frame = requestAnimationFrame(() => {
      if (focusItemField(id, field)) setFocusTarget(null)
    })
    return () => cancelAnimationFrame(frame)
  }, [focusTarget, items])

  useEffect(() => {
    return () => {
      for (const timer of leaveTimers.current.values()) window.clearTimeout(timer)
    }
  }, [])

  async function saveItemProduct(item: QuoteItem) {
    const key = item.concept.trim().toLowerCase()
    if (!key || inFlight.current.has(key)) return
    inFlight.current.add(key)
    setSavingId(item.id)
    try {
      const payload = {
        name: item.concept,
        description: item.description,
        unit_price: item.unit_price,
      }
      const saved = persistProduct
        ? await persistProduct(payload)
        : await saveProduct(supabase, userId, companyId, payload)
      onProductsChange(upsertProductList(products, saved))
      toast.success("Quedó en el catálogo")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar el producto")
    } finally {
      inFlight.current.delete(key)
      setSavingId(null)
    }
  }

  function withPrice(item: QuoteItem, raw: string): QuoteItem {
    const parsed = parseDecimalInput(raw)
    const unit_price = parsed ?? item.unit_price
    return { ...item, unit_price, line_total: lineTotal(item.quantity, unit_price) }
  }

  function maybeSaveItem(item: QuoteItem) {
    if (!shouldSaveNewProduct(products, item.concept, item.unit_price)) return
    void saveItemProduct(item)
  }

  function patch(id: string, next: Partial<QuoteItem>) {
    onChange(
      sortedRef.current.map((item) => {
        if (item.id !== id) return item
        const merged = { ...item, ...next }
        merged.line_total = lineTotal(merged.quantity, merged.unit_price)
        return merged
      })
    )
  }

  function startAdd() {
    if (isSheetReopenLocked() || sheetOpen) return
    continueAfterClose.current = false
    appliedSession.current = false
    setPickGuard(false)
    setPicker({ mode: "add" })
    setSheetOpen(true)
  }

  function startEdit(itemId: string) {
    if (isSheetReopenLocked() || sheetOpen) return
    continueAfterClose.current = false
    appliedSession.current = false
    setPickGuard(false)
    setPicker({ mode: "edit", itemId })
    setSheetOpen(true)
  }

  function requestAddRow() {
    if (simple || !wide) {
      startAdd()
      return
    }
    if (isSheetReopenLocked()) return
    addRow()
  }

  function applyConcept(input: {
    concept: string
    description: string | null
    unit_price: number
  }) {
    if (appliedSession.current) return
    appliedSession.current = true
    const session = pickerRef.current
    if (session?.mode === "edit") {
      const current = sortedRef.current.find((row) => row.id === session.itemId)
      patch(session.itemId, {
        concept: input.concept,
        description: input.description,
        unit_price: input.unit_price,
        quantity: current?.quantity || 1,
      })
      continueAfterClose.current = false
      setPickGuard(false)
      lockSheetReopen()
      setSheetOpen(false)
      window.requestAnimationFrame(() => revealQuoteItem(session.itemId))
      return
    }

    const blank = sortedRef.current.find(isBlankQuoteItem)
    const now = new Date().toISOString()
    const filled: QuoteItem = {
      id: blank?.id ?? crypto.randomUUID(),
      quote_id: blank?.quote_id ?? sortedRef.current[0]?.quote_id ?? "",
      position: sortedRef.current.length,
      concept: input.concept,
      description: input.description,
      quantity: 1,
      unit_price: input.unit_price,
      line_total: lineTotal(1, input.unit_price),
      created_at: blank?.created_at ?? now,
      updated_at: now,
    }
    const kept = sortedRef.current.filter((row) => !isBlankQuoteItem(row) && row.id !== filled.id)
    onChange(reindex([...kept, filled]))
    continueAfterClose.current = true
    setPickGuard(true)
    lockSheetReopen()
    setSheetOpen(false)
    window.requestAnimationFrame(() => revealQuoteItem(filled.id))
  }

  function onSheetOpenChange(open: boolean) {
    setSheetOpen(open)
  }

  function onSheetOpenChangeComplete(open: boolean) {
    if (open) {
      appliedSession.current = false
      return
    }
    if (continueAfterClose.current) {
      continueAfterClose.current = false
      appliedSession.current = false
      setPicker({ mode: "add" })
      setSheetOpen(true)
      return
    }
    appliedSession.current = false
    setPicker(null)
    setPickGuard(false)
  }

  function addRow(focus = true) {
    const now = new Date().toISOString()
    const id = crypto.randomUUID()
    onChange(
      reindex([
        ...sorted,
        {
          id,
          quote_id: sorted[0]?.quote_id ?? "",
          position: sorted.length,
          concept: "",
          description: null,
          quantity: 1,
          unit_price: 0,
          line_total: 0,
          created_at: now,
          updated_at: now,
        },
      ])
    )
    if (focus && wide) setFocusTarget({ id, field: "concept" })
    window.requestAnimationFrame(() => revealQuoteItem(id))
  }

  function move(itemId: string, delta: number) {
    const visible = simple
      ? sortedRef.current.filter((row) => !isBlankQuoteItem(row))
      : [...sortedRef.current]
    const index = visible.findIndex((row) => row.id === itemId)
    const target = index + delta
    if (index < 0 || target < 0 || target >= visible.length) return
    const next = [...visible]
    const [row] = next.splice(index, 1)
    next.splice(target, 0, row)
    const blanks = simple ? sortedRef.current.filter(isBlankQuoteItem) : []
    onChange(reindex([...next, ...blanks]))
  }

  function finishPrice(item: QuoteItem, rawPrice: string) {
    const next = withPrice(item, rawPrice)
    patch(item.id, { unit_price: next.unit_price })
    maybeSaveItem(next)
    if (!simple) addRow()
  }

  function remove(id: string) {
    if (leaveTimers.current.has(id)) return
    setLeavingIds((current) => (current.includes(id) ? current : [...current, id]))
    const delay = quoteRowDelay()
    if (delay === 0) {
      onChange(reindex(sortedRef.current.filter((row) => row.id !== id)))
      setLeavingIds((current) => current.filter((rowId) => rowId !== id))
      return
    }
    const timer = window.setTimeout(() => {
      leaveTimers.current.delete(id)
      setLeavingIds((current) => current.filter((rowId) => rowId !== id))
      onChange(reindex(sortedRef.current.filter((row) => row.id !== id)))
    }, delay)
    leaveTimers.current.set(id, timer)
  }

  function rowMotionClass(id: string) {
    return leavingIds.includes(id) ? "quote-row-out pointer-events-none" : "quote-row-in"
  }

  function conceptField(item: QuoteItem) {
    const editing = picker?.mode === "edit" && picker.itemId === item.id
    return (
      <ConceptField
        value={item.concept}
        loading={loadingProducts}
        open={sheetOpen && editing}
        inputClassName={simple ? "h-14 text-lg" : undefined}
        fieldKey={`${item.id}:concept`}
        onOpen={() => {
          if (isBlankQuoteItem(item)) startAdd()
          else startEdit(item.id)
        }}
      />
    )
  }

  const editItem =
    picker?.mode === "edit" ? sorted.find((item) => item.id === picker.itemId) : undefined

  return (
    <div className="space-y-3">
      {hideTitle ? null : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-medium">
              Conceptos
              {loadingProducts ? <Spinner className="size-3.5 text-muted-foreground" /> : null}
            </h2>
            {simple ? null : (
              <p className="hidden text-xs text-muted-foreground lg:block">
                Elige de tu catálogo. El precio se rellena solo.
              </p>
            )}
          </div>
          {simple ? null : (
            <div className="flex flex-wrap gap-2">
              {suggestSlot}
              <Button type="button" variant="outline" data-add-quote-item onClick={requestAddRow}>
                <PlusIcon />
                Concepto
              </Button>
            </div>
          )}
        </div>
      )}

      {shown.length === 0 ? (
        <div className="rounded-2xl bg-white px-4 py-8 text-center ring-1 ring-foreground/10">
          <p className="text-base text-muted-foreground">
            {simple ? "Concepto, cantidad, precio." : "Balatas, aceite, mano de obra."}
          </p>
          <Button type="button" className="mt-4 min-h-11" data-add-quote-item onClick={requestAddRow}>
            <PlusIcon />
            {simple ? "Agregar" : "Agregar concepto"}
          </Button>
          {simple && suggestSlot ? <div className="mt-3 flex justify-center gap-2">{suggestSlot}</div> : null}
        </div>
      ) : null}

      {shown.length > 0 && !wide ? (
        <div className="divide-y divide-foreground/10 rounded-2xl bg-white ring-1 ring-foreground/10">
          {shown.map((item, index) => (
            <div
              key={item.id}
              data-quote-item={item.id}
              className={cn("space-y-2 p-3", rowMotionClass(item.id))}
            >
              {conceptField(item)}
              {simple ? null : (
                <Input
                  value={item.description ?? ""}
                  onChange={(event) => patch(item.id, { description: event.target.value || null })}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter") return
                    event.preventDefault()
                    setFocusTarget({ id: item.id, field: "qty" })
                  }}
                  enterKeyHint="next"
                  placeholder="Detalle"
                />
              )}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Cant.</p>
                  <DecimalInput
                    min={0}
                    value={item.quantity}
                    enterKeyHint="next"
                    data-item-field={`${item.id}:qty`}
                    onCommit={(quantity) => patch(item.id, { quantity })}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter") return
                      event.preventDefault()
                      setFocusTarget({ id: item.id, field: "price" })
                    }}
                    aria-label="Cantidad"
                  />
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Precio</p>
                  <DecimalInput
                    min={0}
                    blankWhenZero
                    value={item.unit_price}
                    enterKeyHint="done"
                    data-item-field={`${item.id}:price`}
                    onCommit={(unit_price) => patch(item.id, { unit_price })}
                    onBlur={(event) => maybeSaveItem(withPrice(item, event.currentTarget.value))}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter") return
                      event.preventDefault()
                      finishPrice(item, event.currentTarget.value)
                    }}
                    aria-label="Precio unitario"
                  />
                </div>
              </div>
              <div className="flex min-h-11 items-center justify-between gap-2">
                <p className="flex min-w-0 items-center gap-2 text-base font-semibold tabular-nums">
                  {savingId === item.id ? <Spinner className="size-4 text-muted-foreground" /> : null}
                  {item.line_total > 0 ? formatMxn(item.line_total) : null}
                </p>
                <div className="flex shrink-0 gap-1">
                  {simple && shown.length < 2 ? null : (
                    <>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-11"
                        onClick={() => move(item.id, -1)}
                        disabled={index === 0}
                        aria-label="Subir"
                        aria-keyshortcuts="Alt+ArrowUp"
                      >
                        <ArrowUpIcon />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-11"
                        onClick={() => move(item.id, 1)}
                        disabled={index === shown.length - 1}
                        aria-label="Bajar"
                        aria-keyshortcuts="Alt+ArrowDown"
                      >
                        <ArrowDownIcon />
                      </Button>
                    </>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-11"
                    onClick={() => remove(item.id)}
                    aria-label="Eliminar concepto"
                  >
                    <Trash2Icon />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {shown.length > 0 && wide ? (
      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <table className="w-full table-fixed text-sm">
          <thead className="bg-slate-50 text-left text-xs text-muted-foreground">
            <tr>
              <th className="w-10 px-2 py-2 font-medium" />
              <th className="px-2 py-2 font-medium">Concepto</th>
              <th className="px-2 py-2 font-medium">Descripción</th>
              <th className="w-[4.5rem] px-2 py-2 font-medium">Cant.</th>
              <th className="w-24 px-2 py-2 font-medium">P. unitario</th>
              <th className="w-24 px-2 py-2 text-right font-medium">Importe</th>
              <th className="w-10 px-2 py-2" />
            </tr>
          </thead>
          <tbody>
            {shown.map((item, index) => (
              <tr
                key={item.id}
                data-quote-item={item.id}
                className={cn("border-t", rowMotionClass(item.id))}
              >
                <td className="px-1 py-1">
                  <div className="flex flex-col">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      tabIndex={-1}
                      onClick={() => move(item.id, -1)}
                      disabled={index === 0}
                      aria-label="Subir"
                      aria-keyshortcuts="Alt+ArrowUp"
                    >
                      <ArrowUpIcon />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      tabIndex={-1}
                      onClick={() => move(item.id, 1)}
                      disabled={index === shown.length - 1}
                      aria-label="Bajar"
                      aria-keyshortcuts="Alt+ArrowDown"
                    >
                      <ArrowDownIcon />
                    </Button>
                  </div>
                </td>
                <td className="px-1 py-1">{conceptField(item)}</td>
                <td className="px-1 py-1">
                  <Input
                    value={item.description ?? ""}
                    onChange={(event) =>
                      patch(item.id, { description: event.target.value || null })
                    }
                    onKeyDown={(event) => {
                      if (event.key !== "Enter") return
                      event.preventDefault()
                      setFocusTarget({ id: item.id, field: "qty" })
                    }}
                    enterKeyHint="next"
                    placeholder="Detalle"
                  />
                </td>
                <td className="px-1 py-1">
                  <DecimalInput
                    min={0}
                    value={item.quantity}
                    enterKeyHint="next"
                    data-item-field={`${item.id}:qty`}
                    onCommit={(quantity) => patch(item.id, { quantity })}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter") return
                      event.preventDefault()
                      setFocusTarget({ id: item.id, field: "price" })
                    }}
                    aria-label="Cantidad"
                  />
                </td>
                <td className="px-1 py-1">
                  <DecimalInput
                    min={0}
                    blankWhenZero
                    value={item.unit_price}
                    enterKeyHint="done"
                    data-item-field={`${item.id}:price`}
                    onCommit={(unit_price) => patch(item.id, { unit_price })}
                    onBlur={(event) => maybeSaveItem(withPrice(item, event.currentTarget.value))}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter") return
                      event.preventDefault()
                      finishPrice(item, event.currentTarget.value)
                    }}
                    aria-label="Precio unitario"
                  />
                </td>
                <td className="px-2 py-1 text-right tabular-nums">
                  <span className="inline-flex items-center justify-end gap-1">
                    {savingId === item.id ? <Spinner className="size-3.5 text-muted-foreground" /> : null}
                    {formatMxn(item.line_total)}
                  </span>
                </td>
                <td className="px-1 py-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    tabIndex={-1}
                    onClick={() => remove(item.id)}
                    aria-label="Eliminar concepto"
                  >
                    <Trash2Icon />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      ) : null}

      {simple && shown.length > 0 ? (
        <div className="space-y-2">
          <Button type="button" variant="outline" className="min-h-11 w-full" data-add-quote-item onClick={requestAddRow}>
            <PlusIcon />
            Agregar
          </Button>
          {suggestSlot ? <div className="flex gap-2">{suggestSlot}</div> : null}
        </div>
      ) : null}

      <ProductSheet
        open={sheetOpen}
        onOpenChange={onSheetOpenChange}
        onOpenChangeComplete={onSheetOpenChangeComplete}
        title={picker?.mode === "edit" ? "Producto" : "Agregar"}
        selectedName={editItem?.concept ?? ""}
        products={products}
        unitPrice={editItem?.unit_price ?? 0}
        saving={editItem ? savingId === editItem.id : false}
        loading={loadingProducts}
        pickGuard={pickGuard}
        onPick={(product) => {
          applyConcept({
            concept: product.name,
            description: product.description,
            unit_price: product.unit_price,
          })
        }}
        onCustom={(name, persist) => {
          applyConcept({
            concept: name,
            description: editItem?.description ?? null,
            unit_price: editItem?.unit_price ?? 0,
          })
          if (persist) {
            const item = editItem ?? sortedRef.current.find((row) => row.concept === name)
            if (item) void saveItemProduct({ ...item, concept: name })
          }
        }}
      />
    </div>
  )
}
