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

  function onKeyDown(event: React.KeyboardEvent, index: number) {
    if (event.key === "Enter" && index === sorted.length - 1) {
      event.preventDefault()
      addRow()
    }
  }

  function move(index: number, dir: -1 | 1) {
    const next = index + dir
    if (next < 0 || next >= sorted.length) return
    const copy = [...sorted]
    const [row] = copy.splice(index, 1)
    copy.splice(next, 0, row)
    onChange(reindex(copy))
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium">Ítems</h2>
        <Button type="button" variant="outline" size="sm" onClick={addRow}>
          <PlusIcon />
          Ítem
        </Button>
      </div>
      <div className="overflow-x-auto rounded-xl ring-1 ring-foreground/10">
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
                    onKeyDown={(event) => onKeyDown(event, index)}
                    placeholder="Concepto"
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
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    value={item.quantity}
                    onChange={(event) =>
                      patch(item.id, { quantity: Number(event.target.value) || 0 })
                    }
                    onKeyDown={(event) => onKeyDown(event, index)}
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
                    onKeyDown={(event) => onKeyDown(event, index)}
                  />
                </td>
                <td className="px-2 py-1 text-right tabular-nums">{formatMxn(item.line_total)}</td>
                <td className="px-1 py-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onChange(reindex(sorted.filter((row) => row.id !== item.id)))}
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
