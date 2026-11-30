"use client"

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DecimalInput } from "@/components/quotes/decimal-input"
import { ConceptField } from "@/components/quotes/concept-field"
import { Spinner } from "@/components/ui/spinner"
import { createClient } from "@/lib/supabase/client"
import { formatMxn } from "@/lib/money"
import { lineTotal } from "@/lib/quotes/calculations"
import { saveProduct, shouldSaveNewProduct, upsertProductList, type Product } from "@/lib/products"
import { parseDecimalInput } from "@/lib/quotes/decimal"
import { quoteRowDelay, revealQuoteItem } from "@/lib/quotes/motion"
import type { QuoteItem } from "@/lib/quotes/types"
import { cn } from "cn"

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
  const inFlight = useRef(new Set<string>())
  const leaveTimers = useRef(new Map<string, number>())
  const sortedRef = useRef(sorted)
  sortedRef.current = sorted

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
      sorted.map((item) => {
        if (item.id !== id) return item
        const merged = { ...item, ...next }
        merged.line_total = lineTotal(merged.quantity, merged.unit_price)
        return merged
      })
    )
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

  function move(index: number, delta: number) {
    const next = [...sorted]
    const target = index + delta
    if (target < 0 || target >= next.length) return
    const [row] = next.splice(index, 1)
    next.splice(target, 0, row)
    onChange(reindex(next))
  }

  function finishPrice(item: QuoteItem, rawPrice: string) {
    const next = withPrice(item, rawPrice)
    patch(item.id, { unit_price: next.unit_price })
    maybeSaveItem(next)
    addRow()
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
    return (
      <ConceptField
        value={item.concept}
        products={products}
        unitPrice={item.unit_price}
        saving={savingId === item.id}
        loading={loadingProducts}
        inputClassName={simple ? "h-14 text-lg" : undefined}
        fieldKey={`${item.id}:concept`}
        onChange={(concept) => patch(item.id, { concept })}
        onPick={(product) => {
          patch(item.id, {
            concept: product.name,
            description: product.description,
            unit_price: product.unit_price,
          })
          window.requestAnimationFrame(() => revealQuoteItem(item.id))
        }}
        onSave={(name) => {
          patch(item.id, { concept: name })
          void saveItemProduct({ ...item, concept: name })
        }}
        onAdvance={() => setFocusTarget({ id: item.id, field: "price" })}
      />
    )
  }

  return (
    <div className="space-y-3">
      {hideTitle ? (
        loadingProducts ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Spinner className="size-3.5" />
            Cargando catálogo…
          </p>
        ) : null
      ) : (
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
              <Button type="button" variant="outline" onClick={() => addRow()}>
                <PlusIcon />
                Concepto
              </Button>
            </div>
          )}
        </div>
      )}

      {sorted.length === 0 ? (
        <div className="rounded-2xl bg-white px-4 py-8 text-center ring-1 ring-foreground/10">
          <p className="text-base text-muted-foreground">
            {simple ? "Concepto, cantidad, precio." : "Balatas, aceite, mano de obra."}
          </p>
          <Button type="button" className="mt-4 min-h-11" onClick={() => addRow()}>
            <PlusIcon />
            Agregar concepto
          </Button>
          {simple && suggestSlot ? <div className="mt-3 flex justify-center gap-2">{suggestSlot}</div> : null}
        </div>
      ) : null}

      {sorted.length > 0 && !wide ? (
        <div className="divide-y divide-foreground/10 rounded-2xl bg-white ring-1 ring-foreground/10">
          {sorted.map((item, index) => (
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
                  {simple && sorted.length < 2 ? null : (
                    <>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-11"
                        onClick={() => move(index, -1)}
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
                        onClick={() => move(index, 1)}
                        disabled={index === sorted.length - 1}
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

      {sorted.length > 0 && wide ? (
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
            {sorted.map((item, index) => (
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
                      onClick={() => move(index, -1)}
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
                      onClick={() => move(index, 1)}
                      disabled={index === sorted.length - 1}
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

      {simple && sorted.length > 0 ? (
        <div className="space-y-2">
          <Button type="button" variant="outline" className="min-h-11 w-full" onClick={() => addRow()}>
            <PlusIcon />
            Agregar concepto
          </Button>
          {suggestSlot ? <div className="flex gap-2">{suggestSlot}</div> : null}
        </div>
      ) : null}
    </div>
  )
}
