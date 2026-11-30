"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ColorPicker } from "@/components/brand/color-picker"
import { LogoUploader } from "@/components/brand/logo-uploader"
import { createClient } from "@/lib/supabase/client"
import { isHexColor } from "@/lib/brand"
import { saveCompanyBrand } from "@/lib/companies"
import { refreshApp } from "@/lib/refresh-app"
import { PendingLabel } from "@/components/ui/spinner"
import { TemplatePicker } from "@/components/onboarding/template-picker"
import { parseQuoteTemplate } from "@/lib/quotes/templates"
import type { BrandSettings } from "@/lib/quotes/types"

type Props = {
  userId: string
  companyId: string
  initial: BrandSettings
  initialLogoUrl: string | null
}

export function BrandSettingsForm({ userId, companyId, initial, initialLogoUrl }: Props) {
  const router = useRouter()
  const [brand, setBrand] = useState(initial)
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl)
  const [saveLabel, setSaveLabel] = useState("Guardado")
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const brandRef = useRef(brand)
  const supabase = createClient()

  async function persist() {
    const next = brandRef.current
    setSaveLabel("Guardando…")
    const color = isHexColor(next.primary_color) ? next.primary_color : initial.primary_color
    try {
      await saveCompanyBrand(supabase, userId, companyId, {
        name: next.business_name,
        primaryColor: color,
        logoPath: next.logo_path,
        template: parseQuoteTemplate(next.quote_template),
        taxRate: next.default_tax_rate,
      })
      await refreshApp(() => router.refresh())
      setSaveLabel("Guardado")
    } catch (error) {
      setSaveLabel("Error al guardar")
      toast.error(error instanceof Error ? error.message : "No se pudo guardar")
    }
  }

  function schedule(next: BrandSettings) {
    brandRef.current = next
    setBrand(next)
    setSaveLabel("Cambios pendientes")
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      void persist()
    }, 800)
  }

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  return (
    <div className="max-w-2xl space-y-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-foreground/10">
      <PendingLabel pending={saveLabel === "Guardando…" || saveLabel === "Cambios pendientes"}>
        {saveLabel}
      </PendingLabel>
      <div className="space-y-1.5">
        <Label htmlFor="business_name">Nombre del negocio</Label>
        <Input
          id="business_name"
          value={brand.business_name}
          onChange={(event) => schedule({ ...brand, business_name: event.target.value })}
          placeholder="Refacciones La 20"
        />
      </div>
      <ColorPicker
        value={brand.primary_color}
        onChange={(primary_color) => schedule({ ...brand, primary_color })}
      />
      <div className="space-y-2">
        <Label>Estilo de cotización</Label>
        <TemplatePicker
          value={parseQuoteTemplate(brand.quote_template)}
          color={isHexColor(brand.primary_color) ? brand.primary_color : "#0F766E"}
          onChange={(quote_template) => schedule({ ...brand, quote_template })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="default_tax_rate">IVA por defecto (%)</Label>
        <Input
          id="default_tax_rate"
          type="number"
          min={0}
          max={100}
          step="0.01"
          value={brand.default_tax_rate}
          onChange={(event) =>
            schedule({ ...brand, default_tax_rate: Number(event.target.value) || 0 })
          }
        />
        <p className="text-xs text-muted-foreground">
          No cambia cotizaciones ya creadas. México: 16 % por defecto.
        </p>
      </div>
      <LogoUploader
        userId={userId}
        companyId={companyId}
        logoPath={brand.logo_path}
        logoUrl={logoUrl}
        businessName={brand.business_name}
        color={isHexColor(brand.primary_color) ? brand.primary_color : "#0F766E"}
        onUploaded={(path, url) => {
          setBrand((current) => {
            const next = { ...current, logo_path: path }
            brandRef.current = next
            return next
          })
          setLogoUrl(url)
        }}
        onRemoved={() => {
          setBrand((current) => {
            const next = { ...current, logo_path: null }
            brandRef.current = next
            return next
          })
          setLogoUrl(null)
        }}
      />
    </div>
  )
}
