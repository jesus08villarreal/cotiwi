"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ColorPicker } from "@/components/brand/color-picker"
import { LogoUploader } from "@/components/brand/logo-uploader"
import { createClient } from "@/lib/supabase/client"
import { isHexColor } from "@/lib/brand"
import type { BrandSettings } from "@/lib/quotes/types"

type Props = {
  userId: string
  initial: BrandSettings
  initialLogoUrl: string | null
}

export function BrandSettingsForm({ userId, initial, initialLogoUrl }: Props) {
  const [brand, setBrand] = useState(initial)
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl)
  const [saveLabel, setSaveLabel] = useState("Guardado")
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const supabase = createClient()

  async function persist(next: BrandSettings) {
    setSaveLabel("Guardando…")
    const color = isHexColor(next.primary_color) ? next.primary_color : initial.primary_color
    const { error } = await supabase
      .from("brand_settings")
      .update({
        business_name: next.business_name,
        primary_color: color,
        default_tax_rate: next.default_tax_rate,
      })
      .eq("user_id", userId)
    if (error) {
      setSaveLabel("Error al guardar")
      toast.error(error.message)
      return
    }
    setSaveLabel("Guardado")
  }

  function schedule(next: BrandSettings) {
    setBrand(next)
    setSaveLabel("Cambios pendientes")
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      void persist(next)
    }, 800)
  }

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  return (
    <div className="max-w-xl space-y-6 rounded-2xl bg-white p-6 ring-1 ring-foreground/10">
      <p className="text-xs text-muted-foreground">{saveLabel}</p>
      <div className="space-y-1.5">
        <Label htmlFor="business_name">Nombre del negocio</Label>
        <Input
          id="business_name"
          value={brand.business_name}
          onChange={(event) => schedule({ ...brand, business_name: event.target.value })}
          placeholder="Estudio Norte"
        />
      </div>
      <ColorPicker
        value={brand.primary_color}
        onChange={(primary_color) => schedule({ ...brand, primary_color })}
      />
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
        logoPath={brand.logo_path}
        logoUrl={logoUrl}
        onUploaded={(path, url) => {
          setBrand((current) => ({ ...current, logo_path: path }))
          setLogoUrl(url)
        }}
        onRemoved={() => {
          setBrand((current) => ({ ...current, logo_path: null }))
          setLogoUrl(null)
        }}
      />
    </div>
  )
}
