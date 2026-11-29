import type { ReactNode } from "react"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { AppNav } from "@/components/layout/app-nav"
import { GettingStarted } from "@/components/onboarding/getting-started"
import { getActiveCompanyId, listCompanies } from "@/lib/companies"

export async function AppShell({ children }: { children: ReactNode }) {
  await connection()
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const [{ data: profile }, companies, { data: quotes }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, active_company_id")
      .eq("id", user.id)
      .maybeSingle(),
    listCompanies(supabase, user.id),
    supabase.from("quotes").select("client_name, total, company_id").eq("user_id", user.id),
  ])

  const activeCompanyId =
    profile?.active_company_id ?? (await getActiveCompanyId(supabase, user.id))
  const scoped = (quotes ?? []).filter((row) =>
    activeCompanyId ? row.company_id === activeCompanyId : true
  )
  const hasBrand = companies.some((company) => company.name.trim())
  const hasClient = scoped.some((row) => Boolean(row.client_name?.trim()))
  const hasItems = scoped.some((row) => Number(row.total) > 0)

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <AppNav
        email={user.email ?? "cuenta"}
        name={profile?.full_name}
        userId={user.id}
        companies={companies}
        activeCompanyId={activeCompanyId}
      />
      <div className="mx-auto w-full max-w-6xl flex-1 px-3 py-4 sm:px-4 sm:py-6">{children}</div>
      <GettingStarted hasBrand={hasBrand} hasClient={hasClient} hasItems={hasItems} />
    </div>
  )
}
