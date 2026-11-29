import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { BrandSettingsForm } from "@/components/brand/brand-settings-form"
import { defaultBrand, logoPublicUrl, mapBrand } from "@/lib/brand"

export const metadata = {
  title: "Marca",
}

async function SettingsBody() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: brandRow } = await supabase
    .from("brand_settings")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle()

  const brand = brandRow ? mapBrand(brandRow) : defaultBrand(user.id)

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Marca</h1>
        <p className="text-sm text-muted-foreground">
          Nombre, color, estilo, IVA y logo. Se usan en la vista previa y el PDF.
        </p>
      </div>
      <BrandSettingsForm
        userId={user.id}
        initial={brand}
        initialLogoUrl={logoPublicUrl(supabase, brand.logo_path)}
      />
    </div>
  )
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando ajustes…</p>}>
      <SettingsBody />
    </Suspense>
  )
}
