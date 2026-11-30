"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DecimalInput } from "@/components/quotes/decimal-input"
import { formatMxn } from "@/lib/money"
import type { DraftSuggestLine } from "@/lib/ai/commit-suggest"

export function SuggestLines({
  lines,
  onPatch,
}: {
  lines: DraftSuggestLine[]
  onPatch: (index: number, patch: Partial<DraftSuggestLine>) => void
}) {
  return (
    <ul className="space-y-3">
      {lines.map((line, index) => (
        <li key={`${line.concept}-${index}`} className="rounded-xl bg-muted/60 p-3 ring-1 ring-border">
          <div className="mb-2 flex items-center justify-between gap-2">
            <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={line.included}
                onChange={(event) => onPatch(index, { included: event.target.checked })}
              />
              {line.source === "catalog" ? "Ya lo tienes" : "Se crea en productos"}
            </label>
            {line.source === "catalog" && line.unit_price > 0 ? (
              <span className="text-xs text-muted-foreground">{formatMxn(line.unit_price)}</span>
            ) : null}
          </div>
          <div className="grid gap-2">
            <Input
              value={line.concept}
              onChange={(event) => onPatch(index, { concept: event.target.value })}
              aria-label="Concepto"
            />
            <Input
              value={line.description}
              onChange={(event) => onPatch(index, { description: event.target.value })}
              placeholder="Detalle (opcional)"
            />
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Cant.</Label>
                <DecimalInput
                  min={0}
                  value={line.quantity}
                  onCommit={(quantity) => onPatch(index, { quantity })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Precio</Label>
                <DecimalInput
                  min={0}
                  blankWhenZero
                  value={line.unit_price}
                  onCommit={(unit_price) => onPatch(index, { unit_price })}
                />
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}
