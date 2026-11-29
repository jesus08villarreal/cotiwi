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
}

export function LogoUploader({ userId, companyId, logoPath, logoUrl, onUploaded, onRemoved }: Props) {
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
    const folder = companyId || "tmp"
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

    if (companyId) {
      const { error: updateError } = await supabase
        .from("brand_settings")
        .update({ logo_path: path })
        .eq("company_id", companyId)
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
    <div className="space-y-3">
      <p className="text-sm font-medium">Logo</p>
      <div
        className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-6 text-center"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          const file = event.dataTransfer.files[0]
          if (file) void onFile(file)
        }}
      >
        {logoUrl ? (
          <img src={logoUrl} alt="Logo del negocio" className="h-16 max-w-[12rem] object-contain" />
        ) : (
          <p className="text-sm text-muted-foreground">Arrastra una imagen o elige un archivo</p>
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.webp,.svg"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void onFile(file)
            event.target.value = ""
          }}
        />
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => inputRef.current?.click()}>
            Subir logo
          </Button>
          {logoPath ? (
            <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => void removeLogo()}>
              Quitar logo
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
