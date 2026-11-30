import { Suspense } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { ClientForm } from "@/components/clients/client-form"
import { NoActiveCompany } from "@/components/layout/no-active-company"
import { getActiveCompanyId } from "@/lib/companies"

export const instant = false

export const metadata = {
  title: "Agregar cliente",
}

async function NewClientBody() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const companyId = await getActiveCompanyId(supabase, user.id)

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Agenda</p>
        <h1 className="text-2xl font-semibold tracking-tight">Agregar cliente</h1>
        <p className="text-sm text-muted-foreground">Nombre, empresa, correo y teléfono. Queda en este negocio.</p>
        <Link href="/app/clients" className="mt-2 inline-block text-sm text-primary hover:underline">
          Volver a clientes
        </Link>
      </div>
      {companyId ? <ClientForm userId={user.id} companyId={companyId} /> : <NoActiveCompany noun="clientes" />}
    </div>
  )
}

export default function NewClientPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando…</p>}>
      <NewClientBody />
    </Suspense>
  )
}
