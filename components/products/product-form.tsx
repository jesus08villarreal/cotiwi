"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ConfirmDelete } from "@/components/ui/confirm-delete"
import { DecimalInput } from "@/components/quotes/decimal-input"
import { UseProductButton } from "@/components/products/use-product-button"
import { createClient } from "@/lib/supabase/client"
import { deleteProduct, saveProduct, updateProduct, type Product } from "@/lib/products"
import { refreshApp } from "@/lib/refresh-app"

export function ProductForm({
  userId,
  companyId,
  initial,
}: {
  userId: string
  companyId: string
  initial?: Product
}) {
  const router = useRouter()
  const supabase = createClient()
  const priceRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(initial?.name ?? "")
  const [description, setDescription] = useState(initial?.description ?? "")
  const [unitPrice, setUnitPrice] = useState(initial?.unit_price ?? 0)
  const [busy, setBusy] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!name.trim()) {
      toast.error("Escribe el concepto")
      return
    }
    setBusy(true)
    try {
      const payload = { name, description, unit_price: unitPrice }
      if (initial) {
        await updateProduct(supabase, initial.id, payload)
        toast.success("Producto actualizado")
      } else {
        await saveProduct(supabase, userId, companyId, payload)
        toast.success("Quedó en el catálogo")
      }
      router.replace("/app/products")
      await refreshApp(() => router.refresh())
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar")
      setBusy(false)
    }
  }

  async function onDelete() {
    if (!initial) return
    setDeleting(true)
    try {
      await deleteProduct(supabase, initial.id)
      toast.success("Producto eliminado")
      router.replace("/app/products")
      await refreshApp(() => router.refresh())
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo eliminar")
      setDeleting(false)
    }
  }

  return (
    <>
      <form onSubmit={(event) => void onSubmit(event)} className="max-w-2xl space-y-6">
        <div className="space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-foreground/10">
          <div className="space-y-1.5">
            <Label htmlFor="product-name">Concepto</Label>
            <Input
              id="product-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Balatas delanteras"
              autoFocus
              autoComplete="off"
              enterKeyHint="next"
              onKeyDown={(event) => {
                if (event.key !== "Enter") return
                event.preventDefault()
                priceRef.current?.focus()
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="product-price">Precio (MXN, sin IVA)</Label>
            <DecimalInput
              ref={priceRef}
              id="product-price"
              value={unitPrice}
              onCommit={setUnitPrice}
              blankWhenZero={!initial}
              enterKeyHint="done"
            />
            <p className="text-xs text-muted-foreground">El IVA se suma en la cotización. México: 16 %.</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="product-detail">Detalle (opcional)</Label>
            <Input
              id="product-detail"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Marca, auto o medida"
              autoComplete="off"
              enterKeyHint="done"
            />
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button type="submit" pending={busy} className="w-full sm:w-auto">
            {initial ? "Guardar cambios" : "Guardar"}
          </Button>
          {initial ? (
            <UseProductButton
              userId={userId}
              product={{ ...initial, name, description: description.trim() || null, unit_price: unitPrice }}
              variant="outline"
              className="w-full sm:w-auto"
              label="Usar en cotización"
            />
          ) : null}
        </div>
      </form>

      {initial ? (
        <ConfirmDelete
          className="mt-10"
          label="Eliminar"
          title={`¿Eliminar ${initial.name || "este producto"}?`}
          description="Se quita del catálogo. Las cotizaciones que ya lo usaron no cambian."
          pending={deleting}
          onConfirm={onDelete}
        />
      ) : null}
    </>
  )
}
