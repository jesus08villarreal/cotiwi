import { redirect } from "next/navigation"
import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard"
import { logoPublicUrl, mapBrand } from "@/lib/brand"

export const metadata = {
  title: "Empezar",
}

async function OnboardingBody() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const [{ data: brandRow }, { data: profile }, { count }] = await Promise.all([
    supabase.from("brand_settings").select("*").eq("user_id", user.id).maybeSingle(),
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    supabase
      .from("quotes")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
  ])

  const brand = brandRow
    ? mapBrand(brandRow)
    : {
        user_id: user.id,
        business_name: "",
        logo_path: null,
        primary_color: "#0F766E",
        default_tax_rate: 16,
        currency: "MXN",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

  if (brand.business_name.trim() && (count ?? 0) > 0) {
    redirect("/app")
  }

  return (
    <OnboardingWizard
      userId={user.id}
      profileName={profile?.full_name ?? null}
      initialBrand={brand}
      initialLogoUrl={logoPublicUrl(supabase, brand.logo_path)}
      initialStep={brand.business_name.trim() ? 2 : 1}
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
