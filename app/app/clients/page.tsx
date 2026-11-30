import Link from "next/link"
import { Suspense } from "react"
import { PlusIcon } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { buttonVariants } from "@/components/ui/button"
import { NoActiveCompany } from "@/components/layout/no-active-company"
import { ClientList } from "@/components/clients/client-list"
import { listClients } from "@/lib/clients"
import { getActiveCompanyId } from "@/lib/companies"
import { cn } from "cn"

export const instant = false

export const metadata = {
  title: "Clientes",
}

function AddClientLink({ className }: { className?: string }) {
  return (
    <Link href="/app/clients/new" className={cn(buttonVariants(), "min-h-11", className)}>
      <PlusIcon />
      Agregar cliente
    </Link>
  )
}

async function ClientsBody() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const companyId = await getActiveCompanyId(supabase, user.id)
  if (!companyId) {
    return (
      <div className="space-y-6">
        <Header />
        <NoActiveCompany noun="clientes" />
      </div>
    )
  }

  const clients = await listClients(supabase, companyId)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Header />
        <AddClientLink className="w-full sm:w-auto" />
      </div>

      <ClientList clients={clients} />
    </div>
  )
}

function Header() {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Agenda</p>
      <h1 className="text-2xl font-semibold tracking-tight">Clientes</h1>
      <p className="text-sm text-muted-foreground">Los de siempre. Los eliges al cotizar.</p>
    </div>
  )
}

export default function ClientsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando clientes…</p>}>
      <ClientsBody />
    </Suspense>
  )
}
