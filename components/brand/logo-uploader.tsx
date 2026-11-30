"use client"

import { useRef, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { BRAND_BUCKET } from "@/lib/brand"

const ALLOWED = ["png", "jpg", "jpeg", "webp", "svg"]
const MAX_BYTES = 2 * 1024 * 1024

type Props = {
  userId: string
  companyId?: string | null
  logoPath: string | null
  logoUrl: string | null
  onUploaded: (path: string, publicUrl: string) => void
  onRemoved: () => void
  ensureCompany?: () => Promise<string>
}

export function LogoUploader({
  userId,
  companyId,
  logoPath,
  logoUrl,
  onUploaded,
  onRemoved,
  ensureCompany,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const supabase = createClient()

  async function onFile(file: File) {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? ""
    if (!ALLOWED.includes(ext)) {
      toast.error("Usa PNG, JPG, WEBP o SVG")
      return
    }
    if (file.size > MAX_BYTES) {
      toast.error("El logo debe pesar máximo 2 MB")
      return
    }

    setBusy(true)
    let folder = companyId ?? ""
    if (!folder && ensureCompany) {
      try {
        folder = await ensureCompany()
      } catch (error) {
        setBusy(false)
        toast.error(error instanceof Error ? error.message : "No se pudo guardar el negocio")
        return
      }
    }
    if (!folder) {
      setBusy(false)
      toast.error("Guarda el nombre del negocio antes de subir el logo")
      return
    }
    const path = `${userId}/${folder}/logo.${ext === "jpeg" ? "jpg" : ext}`
    const { error } = await supabase.storage.from(BRAND_BUCKET).upload(path, file, {
      upsert: true,
      contentType: file.type,
    })
    if (error) {
      setBusy(false)
      toast.error(error.message)
      return
    }

    if (folder) {
      const { error: updateError } = await supabase
        .from("brand_settings")
        .update({ logo_path: path })
        .eq("company_id", folder)
      if (updateError) {
        setBusy(false)
        toast.error(updateError.message)
        return
      }
    }

    setBusy(false)

    const { data } = supabase.storage.from(BRAND_BUCKET).getPublicUrl(path)
    onUploaded(path, `${data.publicUrl}?t=${Date.now()}`)
    toast.success("Logo actualizado")
  }

  async function removeLogo() {
    setBusy(true)
    if (logoPath) {
      await supabase.storage.from(BRAND_BUCKET).remove([logoPath])
    }
    if (companyId) {
      const { error } = await supabase
        .from("brand_settings")
        .update({ logo_path: null })
        .eq("company_id", companyId)
      if (error) {
        setBusy(false)
        toast.error(error.message)
        return
      }
    }
    setBusy(false)
    onRemoved()
    toast.success("Logo eliminado")
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Logo</p>
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          const file = event.dataTransfer.files[0]
          if (file) void onFile(file)
        }}
        className="flex min-h-28 w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-4 py-5 text-center active:bg-slate-50"
      >
        {logoUrl ? (
          <img src={logoUrl} alt="Logo del negocio" className="h-14 max-w-[10rem] object-contain" />
        ) : (
          <p className="text-sm text-muted-foreground">Toca para subir tu logo</p>
        )}
        <span className="text-xs text-muted-foreground">PNG, JPG o SVG · máx. 2 MB</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.webp,.svg,image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) void onFile(file)
          event.target.value = ""
        }}
      />
      <div className="flex gap-2">
        <Button type="button" variant="outline" className="min-h-11 flex-1" disabled={busy} onClick={() => inputRef.current?.click()}>
          Elegir archivo
        </Button>
        {logoPath ? (
          <Button type="button" variant="ghost" className="min-h-11 flex-1" disabled={busy} onClick={() => void removeLogo()}>
            Quitar
          </Button>
        ) : null}
      </div>
    </div>
  )
}
