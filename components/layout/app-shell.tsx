import type { ReactNode } from "react"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { AppNav } from "@/components/layout/app-nav"
import { AppFrame } from "@/components/layout/app-frame"
import { GettingStarted } from "@/components/onboarding/getting-started"
import { EmptyDraftEditorProvider } from "@/components/quotes/empty-draft-editor"
import { DEFAULT_PRIMARY_COLOR, companyDisplayName, logoPublicUrl } from "@/lib/brand"
import { getActiveCompanyId, listCompaniesWithBrand } from "@/lib/companies"

export async function AppShell({ children }: { children: ReactNode }) {
  await connection()
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const [{ data: profile }, rows, { data: quotes }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, active_company_id")
      .eq("id", user.id)
      .maybeSingle(),
    listCompaniesWithBrand(supabase, user.id),
    supabase.from("quotes").select("client_name, total, company_id").eq("user_id", user.id),
  ])

  const companies = rows.map(({ company, brand }) => ({
    id: company.id,
    name: companyDisplayName(company.name, brand?.business_name),
    logoUrl: logoPublicUrl(supabase, brand?.logo_path, brand?.updated_at),
    color: brand?.primary_color || DEFAULT_PRIMARY_COLOR,
  }))

  const activeCompanyId =
    profile?.active_company_id ?? (await getActiveCompanyId(supabase, user.id))
  const scoped = (quotes ?? []).filter((row) =>
    activeCompanyId ? row.company_id === activeCompanyId : true
  )
  const hasBrand = rows.some(
    ({ company, brand }) => Boolean(company.name.trim() || brand?.business_name.trim())
  )
  const hasClient = scoped.some((row) => Boolean(row.client_name?.trim()))
  const hasItems = scoped.some((row) => Number(row.total) > 0)

  return (
    <EmptyDraftEditorProvider>
      <div className="flex min-h-svh flex-col bg-background">
        <AppNav
          email={user.email ?? "cuenta"}
          name={profile?.full_name}
          userId={user.id}
          companies={companies}
          activeCompanyId={activeCompanyId}
        />
        <AppFrame>{children}</AppFrame>
        <GettingStarted hasBrand={hasBrand} hasClient={hasClient} hasItems={hasItems} />
      </div>
    </EmptyDraftEditorProvider>
  )
}
