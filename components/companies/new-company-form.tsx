"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2Icon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ColorPicker } from "@/components/brand/color-picker"
import { TemplatePicker } from "@/components/onboarding/template-picker"
import { createClient } from "@/lib/supabase/client"
import { DEFAULT_PRIMARY_COLOR, isHexColor } from "@/lib/brand"
import { createCompany } from "@/lib/companies"
import type { QuoteTemplateId } from "@/lib/quotes/types"

export function NewCompanyForm({ userId }: { userId: string }) {
  const router = useRouter()
  const supabase = createClient()
  const [name, setName] = useState("")
  const [color, setColor] = useState(DEFAULT_PRIMARY_COLOR)
  const [template, setTemplate] = useState<QuoteTemplateId>("classic")
  const [taxRate, setTaxRate] = useState(16)
  const [busy, setBusy] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!name.trim()) {
      toast.error("Escribe el nombre del negocio")
      return
    }
    setBusy(true)
    try {
      const created = await createCompany(supabase, userId, {
        name: name.trim(),
        primaryColor: isHexColor(color) ? color : DEFAULT_PRIMARY_COLOR,
        template,
        taxRate,
      })
      toast.success("Negocio creado")
      router.replace(`/app/companies/${created.company.id}`)
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo crear")
      setBusy(false)
    }
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="max-w-2xl space-y-6">
      <div className="space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-foreground/10">
        <div className="space-y-1.5">
          <Label htmlFor="name">Nombre</Label>
          <Input
            id="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Estudio Norte"
            autoFocus
          />
        </div>
        <ColorPicker value={color} onChange={setColor} />
        <div className="space-y-2">
          <Label>Estilo</Label>
          <TemplatePicker value={template} color={color} onChange={setTemplate} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tax">IVA por defecto (%)</Label>
          <Input
            id="tax"
            type="number"
            min={0}
            max={100}
            step="0.01"
            value={taxRate}
            onChange={(event) => setTaxRate(Number(event.target.value) || 0)}
          />
        </div>
      </div>
      <Button type="submit" disabled={busy}>
        {busy ? <Loader2Icon className="animate-spin" /> : null}
        Agregar negocio
      </Button>
    </form>
  )
}
