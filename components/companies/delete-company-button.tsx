"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ConfirmDelete } from "@/components/ui/confirm-delete"
import { createClient } from "@/lib/supabase/client"
import { deleteCompany } from "@/lib/companies"
import { refreshApp } from "@/lib/refresh-app"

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
  const [busy, setBusy] = useState(false)

  async function confirm() {
    setBusy(true)
    try {
      await deleteCompany(supabase, userId, companyId)
      toast.success("Negocio eliminado")
      router.replace("/app/companies")
      await refreshApp(() => router.refresh())
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo eliminar")
      setBusy(false)
    }
  }

  return (
    <ConfirmDelete
      label="Eliminar negocio"
      title={`¿Eliminar ${name || "este negocio"}?`}
      description="Se borran su marca, contador y todas las cotizaciones de este negocio. No se puede deshacer."
      pending={busy}
      onConfirm={confirm}
    />
  )
}
