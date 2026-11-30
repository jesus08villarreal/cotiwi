"use client"

import { useRef, useState } from "react"
import { CameraIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { SuggestLines } from "@/components/quotes/suggest-lines"
import { PagePending } from "@/components/ui/spinner"
import { jpegBlobFromFile } from "@/lib/ai/jpeg-from-file"
import { commitSuggestLines, type AcceptedSuggestItem, type DraftSuggestLine } from "@/lib/ai/commit-suggest"
import { readListFromPath, uploadListPhoto } from "@/lib/ai/read-list"
import { createClient } from "@/lib/supabase/client"
import type { Product } from "@/lib/products"

type Props = {
  quoteId: string
  companyId: string
  userId: string
  products: Product[]
  onProductsChange: (products: Product[]) => void
  onItems: (items: AcceptedSuggestItem[]) => void
  variant?: "outline" | "ghost"
  className?: string
  label?: string
}

export function PhotoListButton({
  quoteId,
  companyId,
  userId,
  products,
  onProductsChange,
  onItems,
  variant = "outline",
  className,
  label = "Foto del recado",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [lines, setLines] = useState<DraftSuggestLine[] | null>(null)

  async function onFile(file: File | undefined) {
    if (!file) return
    setOpen(true)
    setLines(null)
    setLoading(true)
    try {
      const { blob } = await jpegBlobFromFile(file)
      const path = await uploadListPhoto(supabase, userId, companyId, blob)
      const result = await readListFromPath(supabase, {
        path,
        quoteId,
        companyId,
        userId,
        products,
      })
      if (result.provider === "stub" && result.items.length === 0) {
        toast.error("Todavía no se puede leer la foto. Escríbela o usa Armar pedido.")
        setOpen(false)
        return
      }
      if (result.items.length === 0) {
        toast.error("No pude leer el recado. Toma otra foto o escríbelo.")
        setOpen(false)
        return
      }
      setLines(result.items.map((item) => ({ ...item, included: true })))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo leer el recado")
      setOpen(false)
    } finally {
      setLoading(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  function patchLine(index: number, patch: Partial<DraftSuggestLine>) {
    setLines((current) => current?.map((line, i) => (i === index ? { ...line, ...patch } : line)) ?? null)
  }

  async function onConfirm() {
    if (!lines) return
    setConfirming(true)
    try {
      const result = await commitSuggestLines({
        lines,
        products,
        supabase,
        userId,
        companyId,
      })
      onProductsChange(result.catalog)
      onItems(result.accepted)
      setLines(null)
      setOpen(false)
      toast.success(
        result.created > 0
          ? result.created === 1
            ? "Pedido listo. Se guardó 1 producto nuevo."
            : `Pedido listo. Se guardaron ${result.created} productos nuevos.`
          : "Pedido listo. Precios de tu catálogo."
      )
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar en productos")
    } finally {
      setConfirming(false)
    }
  }

  function close() {
    if (loading || confirming) return
    setOpen(false)
    setLines(null)
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => void onFile(event.target.files?.[0])}
      />
      <Button
        type="button"
        variant={variant}
        className={className ?? "min-h-11"}
        pending={loading}
        onClick={() => inputRef.current?.click()}
      >
        <CameraIcon />
        {label}
      </Button>
      <Sheet
        open={open}
        onOpenChange={(next) => {
          if (!next) close()
          else setOpen(true)
        }}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>
              {loading ? "Leyendo el recado…" : "Revisa antes de meterlo"}
            </SheetTitle>
            <SheetDescription>
              {loading
                ? "Subiendo la foto y cruzándola con tus productos."
                : "Lo que ya tienes sale con tu precio. Lo nuevo se guarda en productos si aceptas."}
            </SheetDescription>
          </SheetHeader>
          <SheetBody>
          {loading ? (
            <PagePending label="Leyendo el recado…" />
          ) : lines ? (
            <SuggestLines lines={lines} onPatch={patchLine} />
          ) : null}
          </SheetBody>
          <SheetFooter>
            {lines && !loading ? (
              <>
                <Button type="button" variant="outline" disabled={confirming} onClick={close}>
                  Cancelar
                </Button>
                <Button type="button" pending={confirming} onClick={() => void onConfirm()}>
                  Meter a la cotización
                </Button>
              </>
            ) : (
              <Button type="button" variant="outline" disabled={loading} onClick={close}>
                Cancelar
              </Button>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  )
}
