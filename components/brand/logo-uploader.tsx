"use client"

import { useId, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { LogoCropperDialog } from "@/components/brand/logo-cropper"
import { LogoSquare } from "@/components/brand/logo-square"
import { Spinner } from "@/components/ui/spinner"
import { createClient } from "@/lib/supabase/client"
import { BRAND_BUCKET, DEFAULT_PRIMARY_COLOR } from "@/lib/brand"
import { refreshApp } from "@/lib/refresh-app"
import { cn } from "cn"

const MAX_BYTES = 2 * 1024 * 1024

type Props = {
  userId: string
  companyId?: string | null
  logoPath: string | null
  logoUrl: string | null
  businessName?: string
  color?: string
  onUploaded: (path: string, publicUrl: string) => void
  onRemoved: () => void
  ensureCompany?: () => Promise<string>
}

function fileKind(file: File): { ext: string; raster: boolean } | null {
  const fromName = file.name.split(".").pop()?.toLowerCase() ?? ""
  const mime = file.type.toLowerCase()
  if (fromName === "svg" || mime === "image/svg+xml") return { ext: "svg", raster: false }
  if (fromName === "png" || mime === "image/png") return { ext: "png", raster: true }
  if (fromName === "webp" || mime === "image/webp") return { ext: "webp", raster: true }
  if (fromName === "jpg" || fromName === "jpeg" || mime === "image/jpeg") {
    return { ext: "jpg", raster: true }
  }
  if (fromName === "heic" || fromName === "heif" || mime === "image/heic" || mime === "image/heif") {
    return { ext: "jpg", raster: true }
  }
  if (mime.startsWith("image/") && mime !== "image/svg+xml") return { ext: "png", raster: true }
  return null
}

export function LogoUploader({
  userId,
  companyId,
  logoPath,
  logoUrl,
  businessName = "Negocio",
  color = DEFAULT_PRIMARY_COLOR,
  onUploaded,
  onRemoved,
  ensureCompany,
}: Props) {
  const router = useRouter()
  const inputId = useId()
  const [busy, setBusy] = useState(false)
  const [cropFile, setCropFile] = useState<File | null>(null)
  const supabase = createClient()

  function pick(file: File | undefined) {
    if (!file) return
    const kind = fileKind(file)
    if (!kind) {
      toast.error("Usa PNG, JPG, WEBP o SVG")
      return
    }
    if (file.size > MAX_BYTES) {
      toast.error("El logo debe pesar máximo 2 MB")
      return
    }
    if (!kind.raster) {
      void upload(file, "svg")
      return
    }
    setCropFile(file)
  }

  async function putObject(path: string, file: File) {
    const contentType = file.type || (path.endsWith(".svg") ? "image/svg+xml" : "image/png")
    const first = await supabase.storage.from(BRAND_BUCKET).upload(path, file, {
      upsert: true,
      contentType,
      cacheControl: "0",
    })
    if (!first.error) return
    await supabase.storage.from(BRAND_BUCKET).remove([path])
    const second = await supabase.storage.from(BRAND_BUCKET).upload(path, file, {
      upsert: true,
      contentType,
      cacheControl: "0",
    })
    if (second.error) throw new Error(second.error.message)
  }

  async function upload(file: File, ext: string) {
    setBusy(true)
    try {
      let folder = companyId ?? ""
      if (!folder && ensureCompany) {
        folder = await ensureCompany()
      }
      if (!folder) {
        throw new Error("Guarda el nombre del negocio antes de subir el logo")
      }
      const path = `${userId}/${folder}/logo.${ext === "jpeg" ? "jpg" : ext}`
      await putObject(path, file)
      const { error: updateError } = await supabase
        .from("brand_settings")
        .update({ logo_path: path })
        .eq("company_id", folder)
      if (updateError) throw new Error(updateError.message)
      const { data } = supabase.storage.from(BRAND_BUCKET).getPublicUrl(path)
      onUploaded(path, `${data.publicUrl}?t=${Date.now()}`)
      await refreshApp(() => router.refresh())
      toast.success("Logo actualizado")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo subir el logo")
    } finally {
      setBusy(false)
    }
  }

  async function removeLogo() {
    setBusy(true)
    try {
      if (logoPath) {
        await supabase.storage.from(BRAND_BUCKET).remove([logoPath])
      }
      if (companyId) {
        const { error } = await supabase
          .from("brand_settings")
          .update({ logo_path: null })
          .eq("company_id", companyId)
        if (error) throw new Error(error.message)
      }
      onRemoved()
      await refreshApp(() => router.refresh())
      toast.success("Logo eliminado")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo quitar el logo")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Logo</p>
      <label
        htmlFor={inputId}
        className={cn(
          "relative flex min-h-28 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-4 py-5 text-center active:bg-slate-50",
          busy && "pointer-events-none opacity-60"
        )}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          pick(event.dataTransfer.files[0])
        }}
      >
        <input
          id={inputId}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml,image/heic,image/heif,image/*"
          className="absolute inset-0 z-10 min-h-11 cursor-pointer opacity-0"
          disabled={busy}
          onChange={(event) => {
            pick(event.target.files?.[0])
            event.target.value = ""
          }}
        />
        {busy ? (
          <span className="absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-white/80">
            <Spinner className="size-6 text-primary" />
          </span>
        ) : null}
        {logoUrl ? (
          <LogoSquare src={logoUrl} name={businessName} color={color} size="lg" />
        ) : (
          <p className="text-base text-muted-foreground">Toca para subir tu logo</p>
        )}
        <span className="text-sm text-muted-foreground">PNG, JPG o SVG · máx. 2 MB</span>
      </label>
      <div className="flex gap-2">
        <label
          htmlFor={inputId}
          className={cn(buttonVariants({ variant: "outline" }), "min-h-11 flex-1 cursor-pointer")}
        >
          Elegir archivo
        </label>
        {logoPath ? (
          <Button
            type="button"
            variant="ghost"
            className="min-h-11 flex-1"
            pending={busy}
            onClick={() => void removeLogo()}
          >
            Quitar
          </Button>
        ) : null}
      </div>
      {cropFile ? (
        <LogoCropperDialog
          key={`${cropFile.name}-${cropFile.size}-${cropFile.lastModified}`}
          file={cropFile}
          open
          onOpenChange={(next) => {
            if (!next) setCropFile(null)
          }}
          onCropped={(file) => {
            setCropFile(null)
            void upload(file, "png")
          }}
        />
      ) : null}
    </div>
  )
}
