import { redirect } from "next/navigation"
import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard"
import { defaultBrand, logoPublicUrl, mapBrand } from "@/lib/brand"
import { needsOnboarding } from "@/lib/onboarding"

export const instant = false

export const metadata = {
  title: "Tu PDF en 2 minutos",
}

async function OnboardingBody() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const [{ data: profile }, { data: companyRow }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, onboarding_completed_at, active_company_id, terms_accepted_at")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("companies")
      .select("id")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle(),
  ])

  if (!needsOnboarding(profile)) {
    redirect("/app")
  }

  const { data: brandRow } = companyRow
    ? await supabase.from("brand_settings").select("*").eq("company_id", companyRow.id).maybeSingle()
    : { data: null }

  const brand = brandRow ? mapBrand(brandRow) : defaultBrand(user.id)

  return (
    <OnboardingWizard
      userId={user.id}
      profileName={profile?.full_name ?? null}
      initialBrand={brand}
      initialLogoUrl={logoPublicUrl(supabase, brand.logo_path, brand.updated_at)}
      termsAcceptedAt={profile?.terms_accepted_at}
    />
  )
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Preparando tu cuenta…</p>}>
      <OnboardingBody />
    </Suspense>
  )
}
