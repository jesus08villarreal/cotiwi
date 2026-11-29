import type { ReactNode } from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AppNav } from "@/components/layout/app-nav"
import { GettingStarted } from "@/components/onboarding/getting-started"

export async function AppShell({ children }: { children: ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const [{ data: brand }, { data: quotes }] = await Promise.all([
    supabase.from("brand_settings").select("business_name").eq("user_id", user.id).maybeSingle(),
    supabase.from("quotes").select("client_name, total").eq("user_id", user.id),
  ])

  const hasBrand = Boolean(brand?.business_name?.trim())
  const hasClient = (quotes ?? []).some((row) => Boolean(row.client_name?.trim()))
  const hasItems = (quotes ?? []).some((row) => Number(row.total) > 0)

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <AppNav email={user.email ?? "cuenta"} />
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</div>
      <GettingStarted hasBrand={hasBrand} hasClient={hasClient} hasItems={hasItems} />
    </div>
  )
}
