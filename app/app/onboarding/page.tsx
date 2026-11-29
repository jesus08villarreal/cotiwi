import { redirect } from "next/navigation"
import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard"
import { defaultBrand, logoPublicUrl, mapBrand } from "@/lib/brand"
import { needsOnboarding } from "@/lib/onboarding"

export const metadata = {
  title: "Empezar",
}

async function OnboardingBody() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const [{ data: brandRow }, { data: profile }] = await Promise.all([
    supabase.from("brand_settings").select("*").eq("user_id", user.id).maybeSingle(),
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
  ])

  const brand = brandRow ? mapBrand(brandRow) : defaultBrand(user.id)

  if (!needsOnboarding(brand)) {
    redirect("/app")
  }

  return (
    <OnboardingWizard
      userId={user.id}
      profileName={profile?.full_name ?? null}
      initialBrand={brand}
      initialLogoUrl={logoPublicUrl(supabase, brand.logo_path)}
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
