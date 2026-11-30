"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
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
import { createClient } from "@/lib/supabase/client"
import { deleteCompany } from "@/lib/companies"

export function DeleteCompanyButton({
  userId,
  companyId,
  name,
}: {
  userId: string
  companyId: string
  name: string
}) {
  const router = useRouter()
  const supabase = createClient()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  async function confirm() {
    setBusy(true)
    try {
      await deleteCompany(supabase, userId, companyId)
      toast.success("Negocio eliminado")
      router.replace("/app/companies")
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo eliminar")
      setBusy(false)
    }
  }

  return (
    <>
      <Button type="button" variant="destructive" className="min-h-11" onClick={() => setOpen(true)}>
        Eliminar negocio
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar {name || "este negocio"}?</AlertDialogTitle>
            <AlertDialogDescription>
              Se borran su marca, contador y todas las cotizaciones de este negocio. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" pending={busy} onClick={() => void confirm()}>
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
