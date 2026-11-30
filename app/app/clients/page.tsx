import Link from "next/link"
import { Suspense } from "react"
import { PlusIcon } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { buttonVariants } from "@/components/ui/button"
import { NoActiveCompany } from "@/components/layout/no-active-company"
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

      {clients.length === 0 ? (
        <div className="overflow-hidden rounded-3xl bg-white ring-1 ring-foreground/10">
          <div className="h-1.5 bg-primary" />
          <div className="px-6 py-16 text-center">
            <h2 className="text-lg font-medium tracking-tight">Aún no hay clientes</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
              Nombre, empresa, correo y teléfono. Luego los eliges al cotizar.
            </p>
            <AddClientLink className="mt-5" />
          </div>
        </div>
      ) : (
        <ul className="overflow-hidden rounded-3xl bg-white ring-1 ring-foreground/10">
          {clients.map((client, index) => {
            const meta = [client.company_name, client.email, client.phone]
              .filter((part) => part?.trim())
              .join(" · ")
            return (
              <li key={client.id} className={index === 0 ? "" : "border-t border-foreground/8"}>
                <Link
                  href={`/app/clients/${client.id}`}
                  className="flex min-h-16 flex-col justify-center px-4 py-3 hover:bg-muted/60"
                >
                  <span className="truncate font-medium">{client.name}</span>
                  {meta ? (
                    <span className="truncate text-sm text-muted-foreground">{meta}</span>
                  ) : (
                    <span className="text-sm text-muted-foreground">Sin datos de contacto</span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function Header() {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">Agenda</p>
      <h1 className="text-2xl font-semibold tracking-tight">Clientes</h1>
      <p className="text-sm text-muted-foreground">Lista del negocio activo. Se usan al armar la cotización.</p>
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
