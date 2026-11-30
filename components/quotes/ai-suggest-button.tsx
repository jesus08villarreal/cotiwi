"use client"

import { useState } from "react"
import { ListPlusIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { DecimalInput } from "@/components/quotes/decimal-input"
import { suggestItems } from "@/lib/ai/suggest-items"
import { findProductByName, isNewProductName, saveProduct, type Product } from "@/lib/products"
import { createClient } from "@/lib/supabase/client"
import { formatMxn } from "@/lib/money"
import type { SuggestedItem } from "@/lib/quotes/types"

export type AcceptedSuggestItem = {
  concept: string
  description: string
  quantity: number
  unit_price: number
}

type DraftLine = SuggestedItem & { included: boolean }

type Props = {
  brief: string
  quoteId: string
  companyId: string
  userId: string
  products: Product[]
  onBriefChange: (brief: string) => void
  onProductsChange: (products: Product[]) => void
  onItems: (items: AcceptedSuggestItem[]) => void
  variant?: "outline" | "ghost"
  className?: string
  label?: string
}

export function AiSuggestButton({
  brief,
  quoteId,
  companyId,
  userId,
  products,
  onBriefChange,
  onProductsChange,
  onItems,
  variant = "outline",
  className,
  label = "Armar pedido",
}: Props) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [lines, setLines] = useState<DraftLine[] | null>(null)
  const supabase = createClient()

  async function onSuggest() {
    if (!brief.trim()) {
      toast.error("Escribe lo que te pidieron, por ejemplo: balatas, aceite y mano de obra")
      return
    }
    setLoading(true)
    try {
      const result = await suggestItems(brief, quoteId)
      if (result.items.length === 0) {
        toast.error("No salió nada. Prueba con comas: balatas, aceite, mano de obra")
        return
      }
      setLines(result.items.map((item) => ({ ...item, included: true })))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo armar el pedido")
    } finally {
      setLoading(false)
    }
  }

  function patchLine(index: number, patch: Partial<DraftLine>) {
    setLines((current) =>
      current?.map((line, i) => (i === index ? { ...line, ...patch } : line)) ?? null
    )
  }

  async function onConfirm() {
    const chosen = (lines ?? []).filter((line) => line.included && line.concept.trim())
    if (chosen.length === 0) {
      toast.error("Deja al menos un renglón")
      return
    }
    setConfirming(true)
    try {
      let catalog = products
      const accepted: AcceptedSuggestItem[] = []
      for (const line of chosen) {
        const name = line.concept.trim()
        const description = line.description.trim() || null
        const unitPrice = Number.isFinite(line.unit_price) ? Math.max(0, line.unit_price) : 0
        const existing = findProductByName(catalog, name)
        if (line.create_in_catalog && !existing) {
          const saved = await saveProduct(supabase, userId, companyId, {
            name,
            description,
            unit_price: unitPrice,
          })
          catalog = [...catalog.filter((row) => row.id !== saved.id), saved]
          accepted.push({
            concept: saved.name,
            description: saved.description ?? "",
            quantity: line.quantity || 1,
            unit_price: saved.unit_price,
          })
        } else {
          accepted.push({
            concept: existing?.name ?? name,
            description: existing && !line.description.trim() ? existing.description ?? "" : line.description,
            quantity: line.quantity || 1,
            unit_price: unitPrice,
          })
        }
      }
      onProductsChange(catalog.sort((a, b) => a.name.localeCompare(b.name, "es")))
      onItems(accepted)
      setLines(null)
      setOpen(false)
      const created = chosen.filter(
        (line) => line.create_in_catalog && isNewProductName(products, line.concept)
      ).length
      toast.success(
        created > 0
          ? `Pedido listo. ${created === 1 ? "Se guardó 1 producto nuevo." : `Se guardaron ${created} productos nuevos.`}`
          : "Pedido listo. Precios de tu catálogo."
      )
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar en productos")
    } finally {
      setConfirming(false)
    }
  }

  function close() {
    if (confirming) return
    setOpen(false)
    setLines(null)
  }

  return (
    <>
      <Button type="button" variant={variant} className={className ?? "min-h-11"} onClick={() => setOpen(true)}>
        <ListPlusIcon />
        {label}
      </Button>
      <Sheet
        open={open}
        onOpenChange={(next) => {
          if (!next) close()
          else setOpen(true)
        }}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{lines ? "Revisa antes de meterla" : "¿Qué te pidieron?"}</SheetTitle>
            <SheetDescription>
              {lines
                ? "Lo que ya tienes sale con precio. Lo nuevo se guarda en productos si aceptas."
                : "Ejemplo: balatas, aceite y mano de obra. Buscamos en tu catálogo."}
            </SheetDescription>
          </SheetHeader>

          <SheetBody>
          {lines ? (
            <ul className="space-y-3">
              {lines.map((line, index) => (
                <li key={`${line.concept}-${index}`} className="rounded-xl bg-muted/60 p-3 ring-1 ring-border">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
                      <input
                        type="checkbox"
                        className="size-4 accent-primary"
                        checked={line.included}
                        onChange={(event) => patchLine(index, { included: event.target.checked })}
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
                      onChange={(event) => patchLine(index, { concept: event.target.value })}
                      aria-label="Concepto"
                    />
                    <Input
                      value={line.description}
                      onChange={(event) => patchLine(index, { description: event.target.value })}
                      placeholder="Detalle (opcional)"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-xs">Cant.</Label>
                        <DecimalInput
                          min={0}
                          value={line.quantity}
                          onCommit={(quantity) => patchLine(index, { quantity })}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Precio</Label>
                        <DecimalInput
                          min={0}
                          blankWhenZero
                          value={line.unit_price}
                          onCommit={(unit_price) => patchLine(index, { unit_price })}
                        />
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="ai_brief">Pedido</Label>
              <Textarea
                id="ai_brief"
                value={brief}
                onChange={(event) => onBriefChange(event.target.value)}
                placeholder="balatas, aceite y mano de obra"
                rows={4}
              />
            </div>
          )}
          </SheetBody>

          <SheetFooter>
            {lines ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  disabled={confirming}
                  onClick={() => setLines(null)}
                >
                  Atrás
                </Button>
                <Button type="button" pending={confirming} onClick={() => void onConfirm()}>
                  Meter a la cotización
                </Button>
              </>
            ) : (
              <>
                <Button type="button" variant="outline" onClick={close}>
                  Cancelar
                </Button>
                <Button type="button" pending={loading} onClick={() => void onSuggest()}>
                  Armar pedido
                </Button>
              </>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  )
}
