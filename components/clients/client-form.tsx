"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { createClient as createBrowserClient } from "@/lib/supabase/client"
import { createClient, deleteClient, updateClient, type Client } from "@/lib/clients"

export type ClientFormValue = {
  name: string
  company_name: string
  email: string
  phone: string
}

export function ClientFieldsGrid({
  value,
  onChange,
  autoFocus,
}: {
  value: ClientFormValue
  onChange: (next: ClientFormValue) => void
  autoFocus?: boolean
}) {
  function patch(part: Partial<ClientFormValue>) {
    onChange({ ...value, ...part })
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="client-name">Nombre</Label>
        <Input
          id="client-name"
          value={value.name}
          onChange={(event) => patch({ name: event.target.value })}
          placeholder="Ana López"
          autoFocus={autoFocus}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="client-company">Empresa (opcional)</Label>
        <Input
          id="client-company"
          value={value.company_name}
          onChange={(event) => patch({ company_name: event.target.value })}
          placeholder="Café Aurora"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="client-email">Correo (opcional)</Label>
          <Input
            id="client-email"
            type="email"
            value={value.email}
            onChange={(event) => patch({ email: event.target.value })}
            placeholder="ana@empresa.mx"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="client-phone">Teléfono (opcional)</Label>
          <Input
            id="client-phone"
            type="tel"
            value={value.phone}
            onChange={(event) => patch({ phone: event.target.value })}
            placeholder="81 1234 5678"
          />
        </div>
      </div>
    </div>
  )
}

export function ClientForm({
  userId,
  companyId,
  initial,
}: {
  userId: string
  companyId: string
  initial?: Client
}) {
  const router = useRouter()
  const supabase = createBrowserClient()
  const [value, setValue] = useState<ClientFormValue>({
    name: initial?.name ?? "",
    company_name: initial?.company_name ?? "",
    email: initial?.email ?? "",
    phone: initial?.phone ?? "",
  })
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!value.name.trim()) {
      toast.error("Escribe el nombre del cliente")
      return
    }
    setBusy(true)
    try {
      const payload = {
        name: value.name,
        company_name: value.company_name,
        email: value.email,
        phone: value.phone,
      }
      if (initial) {
        await updateClient(supabase, initial.id, payload)
        toast.success("Cliente actualizado")
        router.replace("/app/clients")
      } else {
        await createClient(supabase, userId, companyId, payload)
        toast.success("Cliente guardado")
        router.replace("/app/clients")
      }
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
      await deleteClient(supabase, initial.id)
      toast.success("Cliente eliminado")
      router.replace("/app/clients")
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
          <ClientFieldsGrid value={value} onChange={setValue} autoFocus />
        </div>
        <Button type="submit" pending={busy} className="w-full sm:w-auto">
          {initial ? "Guardar cambios" : "Guardar cliente"}
        </Button>
      </form>

      {initial ? (
        <section className="mt-10 max-w-2xl space-y-3 border-t border-destructive/20 pt-8">
          <h2 className="text-sm font-medium text-destructive">Eliminar cliente</h2>
          <p className="text-sm text-muted-foreground">
            Las cotizaciones que lo usaban se quedan con el nombre, correo y empresa que ya tenían.
          </p>
          <Button type="button" variant="destructive" className="min-h-11" onClick={() => setConfirmDelete(true)}>
            Eliminar cliente
          </Button>
        </section>
      ) : null}

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar {initial?.name || "este cliente"}?</AlertDialogTitle>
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
