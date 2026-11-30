"use client"

import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatMxn } from "@/lib/money"
import { lineTotal } from "@/lib/quotes/calculations"
import type { QuoteItem } from "@/lib/quotes/types"

type Props = {
  items: QuoteItem[]
  onChange: (items: QuoteItem[]) => void
}

function reindex(items: QuoteItem[]): QuoteItem[] {
  return items.map((item, index) => ({ ...item, position: index }))
}

export function ItemsTable({ items, onChange }: Props) {
  const sorted = [...items].sort((a, b) => a.position - b.position)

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

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault()
      addRow()
    }
  }

  function remove(id: string) {
    onChange(reindex(sorted.filter((row) => row.id !== id)))
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium">Ítems</h2>
        <Button type="button" variant="outline" onClick={addRow}>
          <PlusIcon />
          Ítem
        </Button>
      </div>

      {sorted.length === 0 ? (
        <p className="rounded-2xl bg-white px-4 py-8 text-center text-sm text-muted-foreground ring-1 ring-foreground/10">
          Aún no hay ítems. Pulsa Ítem para agregar el primero.
        </p>
      ) : null}

      <div className={sorted.length === 0 ? "hidden" : "space-y-3 md:hidden"}>
        {sorted.map((item, index) => (
          <article key={item.id} className="space-y-2 rounded-2xl bg-white p-3 ring-1 ring-foreground/10">
            <Input
              value={item.concept}
              onChange={(event) => patch(item.id, { concept: event.target.value })}
              onKeyDown={onKeyDown}
              placeholder="Concepto"
            />
            <Input
              value={item.description ?? ""}
              onChange={(event) => patch(item.id, { description: event.target.value || null })}
              onKeyDown={onKeyDown}
              placeholder="Detalle"
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                min={0}
                step="0.01"
                value={item.quantity}
                onChange={(event) => patch(item.id, { quantity: Number(event.target.value) || 0 })}
                onKeyDown={onKeyDown}
                aria-label="Cantidad"
              />
              <Input
                type="number"
                min={0}
                step="0.01"
                value={item.unit_price}
                onChange={(event) => patch(item.id, { unit_price: Number(event.target.value) || 0 })}
                onKeyDown={onKeyDown}
                aria-label="Precio unitario"
              />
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

      <div className={sorted.length === 0 ? "hidden" : "hidden overflow-x-auto rounded-xl ring-1 ring-foreground/10 md:block"}>
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-slate-50 text-left text-xs text-muted-foreground">
            <tr>
              <th className="w-10 px-2 py-2 font-medium" />
              <th className="px-2 py-2 font-medium">Concepto</th>
              <th className="px-2 py-2 font-medium">Descripción</th>
              <th className="w-24 px-2 py-2 font-medium">Cant.</th>
              <th className="w-32 px-2 py-2 font-medium">P. unitario</th>
              <th className="w-28 px-2 py-2 text-right font-medium">Importe</th>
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
                      onClick={() => move(index, -1)}
                      disabled={index === 0}
                      aria-label="Subir"
                    >
                      <ArrowUpIcon />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => move(index, 1)}
                      disabled={index === sorted.length - 1}
                      aria-label="Bajar"
                    >
                      <ArrowDownIcon />
                    </Button>
                  </div>
                </td>
                <td className="px-1 py-1">
                  <Input
                    value={item.concept}
                    onChange={(event) => patch(item.id, { concept: event.target.value })}
                    onKeyDown={onKeyDown}
                    placeholder="Concepto"
                  />
                </td>
                <td className="px-1 py-1">
                  <Input
                    value={item.description ?? ""}
                    onChange={(event) =>
                      patch(item.id, { description: event.target.value || null })
                    }
                    onKeyDown={onKeyDown}
                    placeholder="Detalle"
                  />
                </td>
                <td className="px-1 py-1">
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    value={item.quantity}
                    onChange={(event) =>
                      patch(item.id, { quantity: Number(event.target.value) || 0 })
                    }
                    onKeyDown={onKeyDown}
                  />
                </td>
                <td className="px-1 py-1">
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    value={item.unit_price}
                    onChange={(event) =>
                      patch(item.id, { unit_price: Number(event.target.value) || 0 })
                    }
                    onKeyDown={onKeyDown}
                  />
                </td>
                <td className="px-2 py-1 text-right tabular-nums">{formatMxn(item.line_total)}</td>
                <td className="px-1 py-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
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
