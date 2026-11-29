import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { BrandSettingsForm } from "@/components/brand/brand-settings-form"
import { logoPublicUrl, mapBrand } from "@/lib/brand"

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

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Marca</h1>
        <p className="text-sm text-muted-foreground">
          Nombre, color, IVA por defecto y logo. Se usan en la vista previa y el PDF.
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
