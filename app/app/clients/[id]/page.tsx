import { notFound } from "next/navigation"
import { Suspense } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { ClientForm } from "@/components/clients/client-form"
import { getClient } from "@/lib/clients"

export const instant = false

export const metadata = {
  title: "Editar cliente",
}

async function ClientBody({ id }: { id: string }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const client = await getClient(supabase, id)
  if (!client || client.user_id !== user.id) notFound()

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Agenda</p>
        <h1 className="text-2xl font-semibold tracking-tight">{client.name}</h1>
        <p className="text-sm text-muted-foreground">Nombre, empresa, correo y teléfono de este cliente.</p>
        <Link href="/app/clients" className="mt-2 inline-block text-sm text-primary hover:underline">
          Todos los clientes
        </Link>
      </div>
      <ClientForm userId={user.id} companyId={client.company_id} initial={client} />
    </div>
  )
}

export default function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando cliente…</p>}>
      <ClientFromParams params={params} />
    </Suspense>
  )
}

async function ClientFromParams({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ClientBody id={id} />
}
