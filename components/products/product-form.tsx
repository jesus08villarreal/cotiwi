"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
import { DecimalInput } from "@/components/quotes/decimal-input"
import { UseProductButton } from "@/components/products/use-product-button"
import { createClient } from "@/lib/supabase/client"
import { deleteProduct, saveProduct, updateProduct, type Product } from "@/lib/products"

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
  const [name, setName] = useState(initial?.name ?? "")
  const [description, setDescription] = useState(initial?.description ?? "")
  const [unitPrice, setUnitPrice] = useState(initial?.unit_price ?? 0)
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!name.trim()) {
      toast.error("Escribe el nombre del producto")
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
        toast.success("Producto guardado")
      }
      router.replace("/app/products")
      router.refresh()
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
      router.refresh()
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
            <Label htmlFor="product-name">Nombre</Label>
            <Input
              id="product-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Balatas delanteras"
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="product-detail">Detalle (opcional)</Label>
            <Textarea
              id="product-detail"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Marca, auto o detalle. El SKU no es obligatorio."
              rows={3}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="product-price">Precio (MXN)</Label>
            <DecimalInput
              id="product-price"
              value={unitPrice}
              onCommit={setUnitPrice}
              blankWhenZero={!initial}
            />
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button type="submit" pending={busy} className="w-full sm:w-auto">
            {initial ? "Guardar cambios" : "Guardar producto"}
          </Button>
          {initial ? (
            <UseProductButton
              userId={userId}
              product={{ ...initial, name, description: description.trim() || null, unit_price: unitPrice }}
              variant="outline"
              className="w-full sm:w-auto"
            />
          ) : null}
        </div>
      </form>

      {initial ? (
        <section className="mt-10 max-w-2xl space-y-3 border-t border-destructive/20 pt-8">
          <h2 className="text-sm font-medium text-destructive">Eliminar producto</h2>
          <p className="text-sm text-muted-foreground">
            Se quita del catálogo. Las cotizaciones que ya lo usaron no cambian.
          </p>
          <Button type="button" variant="destructive" className="min-h-11" onClick={() => setConfirmDelete(true)}>
            Eliminar producto
          </Button>
        </section>
      ) : null}

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar {initial?.name || "este producto"}?</AlertDialogTitle>
            <AlertDialogDescription>
              Se quita de la lista. Las cotizaciones existentes no se borran.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" pending={deleting} onClick={() => void onDelete()}>
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
