import { redirect } from "next/navigation"
import { connection } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getActiveCompanyId } from "@/lib/companies"

export const instant = false

export default async function SettingsPage() {
  await connection()
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")
  const activeId = await getActiveCompanyId(supabase, user.id)
  redirect(activeId ? `/app/companies/${activeId}` : "/app/companies")
}
