import { Suspense } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { NewCompanyForm } from "@/components/companies/new-company-form"

export const instant = false

export const metadata = {
  title: "Agregar negocio",
}

async function NewCompanyBody() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-800">Marca</p>
        <h1 className="text-2xl font-semibold tracking-tight">Agregar negocio</h1>
        <p className="text-sm text-muted-foreground">
          Nombre, color y plantilla. El logo lo subes después. Este negocio queda activo.
        </p>
        <Link href="/app/companies" className="mt-2 inline-block text-sm text-teal-800 hover:underline">
          Volver a negocios
        </Link>
      </div>
      <NewCompanyForm userId={user.id} />
    </div>
  )
}

export default function NewCompanyPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando…</p>}>
      <NewCompanyBody />
    </Suspense>
  )
}
