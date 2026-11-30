"use client"

import { useEffect, useMemo, useState } from "react"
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
import { listProducts, saveProduct, type Product } from "@/lib/products"
import type { QuoteItem } from "@/lib/quotes/types"

type Props = {
  items: QuoteItem[]
  companyId: string
  userId: string
  onChange: (items: QuoteItem[]) => void
}

function reindex(items: QuoteItem[]): QuoteItem[] {
  return items.map((item, index) => ({ ...item, position: index }))
}

export function ItemsTable({ items, companyId, userId, onChange }: Props) {
  const supabase = useMemo(() => createClient(), [])
  const sorted = [...items].sort((a, b) => a.position - b.position)
  const [products, setProducts] = useState<Product[]>([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [savingId, setSavingId] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoadingProducts(true)
    void listProducts(supabase, companyId)
      .then((rows) => {
        if (!cancelled) setProducts(rows)
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : "No se pudieron cargar los productos")
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingProducts(false)
      })
    return () => {
      cancelled = true
    }
  }, [companyId, supabase])

  async function saveItemProduct(item: QuoteItem) {
    setSavingId(item.id)
    try {
      const saved = await saveProduct(supabase, userId, companyId, {
        name: item.concept,
        description: item.description,
        unit_price: item.unit_price,
      })
      setProducts((current) => {
        const without = current.filter((row) => row.id !== saved.id)
        return [...without, saved].sort((a, b) => a.name.localeCompare(b.name, "es"))
      })
      toast.success("Guardado en productos")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar el producto")
    } finally {
      setSavingId(null)
    }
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

  function addRow() {
    const now = new Date().toISOString()
    onChange(
      reindex([
        ...sorted,
        {
          id: crypto.randomUUID(),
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
  }

  function move(index: number, delta: number) {
    const next = [...sorted]
    const target = index + delta
    if (target < 0 || target >= next.length) return
    const [row] = next.splice(index, 1)
    next.splice(target, 0, row)
    onChange(reindex(next))
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key === "Enter") {
      event.preventDefault()
      addRow()
      return
    }
    if ((event.altKey || event.metaKey) && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault()
      move(index, event.key === "ArrowUp" ? -1 : 1)
    }
  }

  function remove(id: string) {
    onChange(reindex(sorted.filter((row) => row.id !== id)))
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-medium">
            Ítems
            {loadingProducts ? <Spinner className="size-3.5 text-muted-foreground" /> : null}
          </h2>
          <p className="hidden text-xs text-muted-foreground lg:block">
            Tab y Enter agregan. Alt+↑/↓ reordena. Los conceptos se sugieren de tus productos.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={addRow}>
          <PlusIcon />
          Ítem
        </Button>
      </div>

      {sorted.length === 0 ? (
        <div className="space-y-3 rounded-2xl bg-white px-4 py-8 text-center ring-1 ring-foreground/10">
          <p className="text-sm text-muted-foreground">Agrega el primer concepto o sugiere un desglose.</p>
          <Button type="button" onClick={addRow}>
            <PlusIcon />
            Agregar ítem
          </Button>
        </div>
      ) : null}

      <div className={sorted.length === 0 ? "hidden" : "space-y-3 lg:hidden"}>
        {sorted.map((item, index) => (
          <article key={item.id} className="space-y-2 rounded-2xl bg-white p-3 ring-1 ring-foreground/10">
            <ConceptField
              value={item.concept}
              products={products}
              saving={savingId === item.id}
              onChange={(concept) => patch(item.id, { concept })}
              onPick={(product) =>
                patch(item.id, {
                  concept: product.name,
                  description: product.description,
                  unit_price: product.unit_price,
                })
              }
              onSave={() => void saveItemProduct(item)}
              onKeyDown={(event) => onKeyDown(event, index)}
            />
            <Input
              value={item.description ?? ""}
              onChange={(event) => patch(item.id, { description: event.target.value || null })}
              onKeyDown={(event) => onKeyDown(event, index)}
              placeholder="Detalle"
            />
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Cant.</p>
                <DecimalInput
                  min={0}
                  value={item.quantity}
                  onCommit={(quantity) => patch(item.id, { quantity })}
                  onKeyDown={(event) => onKeyDown(event, index)}
                  aria-label="Cantidad"
                />
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">P. unitario</p>
                <DecimalInput
                  min={0}
                  blankWhenZero
                  value={item.unit_price}
                  onCommit={(unit_price) => patch(item.id, { unit_price })}
                  onKeyDown={(event) => onKeyDown(event, index)}
                  aria-label="Precio unitario"
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium tabular-nums">{formatMxn(item.line_total)}</p>
              <div className="flex gap-1">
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
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-11"
                  onClick={() => remove(item.id)}
                  aria-label="Eliminar ítem"
                >
                  <Trash2Icon />
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div
        className={
          sorted.length === 0 ? "hidden" : "hidden overflow-hidden rounded-xl ring-1 ring-foreground/10 lg:block"
        }
      >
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
              <tr key={item.id} className="border-t">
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
                <td className="px-1 py-1">
                  <ConceptField
                    value={item.concept}
                    products={products}
                    saving={savingId === item.id}
                    onChange={(concept) => patch(item.id, { concept })}
                    onPick={(product) =>
                      patch(item.id, {
                        concept: product.name,
                        description: product.description,
                        unit_price: product.unit_price,
                      })
                    }
                    onSave={() => void saveItemProduct(item)}
                    onKeyDown={(event) => onKeyDown(event, index)}
                  />
                </td>
                <td className="px-1 py-1">
                  <Input
                    value={item.description ?? ""}
                    onChange={(event) =>
                      patch(item.id, { description: event.target.value || null })
                    }
                    onKeyDown={(event) => onKeyDown(event, index)}
                    placeholder="Detalle"
                  />
                </td>
                <td className="px-1 py-1">
                  <DecimalInput
                    min={0}
                    value={item.quantity}
                    onCommit={(quantity) => patch(item.id, { quantity })}
                    onKeyDown={(event) => onKeyDown(event, index)}
                    aria-label="Cantidad"
                  />
                </td>
                <td className="px-1 py-1">
                  <DecimalInput
                    min={0}
                    blankWhenZero
                    value={item.unit_price}
                    onCommit={(unit_price) => patch(item.id, { unit_price })}
                    onKeyDown={(event) => onKeyDown(event, index)}
                    aria-label="Precio unitario"
                  />
                </td>
                <td className="px-2 py-1 text-right tabular-nums">{formatMxn(item.line_total)}</td>
                <td className="px-1 py-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    tabIndex={-1}
                    onClick={() => remove(item.id)}
                    aria-label="Eliminar ítem"
                  >
                    <Trash2Icon />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
