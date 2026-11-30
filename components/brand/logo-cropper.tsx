"use client"

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  LOGO_EXPORT_SIZE,
  LOGO_MIME,
  clampPan,
  cropSourceRect,
  imageLayout,
} from "@/lib/logo-crop"

type Props = {
  file: File | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onCropped: (file: File) => void
}

export function LogoCropperDialog({ file, open, onOpenChange, onCropped }: Props) {
  const imgRef = useRef<HTMLImageElement | null>(null)
  const viewRef = useRef<HTMLDivElement | null>(null)
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)
  const src = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  const [view, setView] = useState(280)
  const [natural, setNatural] = useState({ w: 0, h: 0 })
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    return () => {
      if (src) URL.revokeObjectURL(src)
    }
  }, [src])

  useLayoutEffect(() => {
    if (!open) return
    const box = viewRef.current
    if (!box) return
    const target: HTMLDivElement = box
    function measure() {
      const width = Math.round(target.getBoundingClientRect().width)
      if (width > 0) setView(width)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(target)
    return () => observer.disconnect()
  }, [open, src])

  function setPan(next: { x: number; y: number }) {
    if (!natural.w) return
    setOffset(clampPan(natural.w, natural.h, view, zoom, next.x, next.y))
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!drag.current) return
    event.preventDefault()
    setPan({
      x: drag.current.ox + (event.clientX - drag.current.x),
      y: drag.current.oy + (event.clientY - drag.current.y),
    })
  }

  function onPointerUp() {
    drag.current = null
  }

  async function confirm() {
    const image = imgRef.current
    if (!image || !natural.w) {
      toast.error("Espera a que cargue la foto")
      return
    }
    setExporting(true)
    try {
      const { sx, sy, sw, sh } = cropSourceRect(natural.w, natural.h, view, zoom, offset.x, offset.y)
      const canvas = document.createElement("canvas")
      canvas.width = LOGO_EXPORT_SIZE
      canvas.height = LOGO_EXPORT_SIZE
      const ctx = canvas.getContext("2d")
      if (!ctx) throw new Error("No se pudo recortar")
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = "high"
      ctx.drawImage(image, sx, sy, sw, sh, 0, 0, LOGO_EXPORT_SIZE, LOGO_EXPORT_SIZE)
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((next) => {
          if (next) resolve(next)
          else reject(new Error("No se pudo recortar"))
        }, LOGO_MIME)
      })
      onCropped(new File([blob], "logo.png", { type: LOGO_MIME }))
      onOpenChange(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo recortar")
    } finally {
      setExporting(false)
    }
  }

  const layout =
    natural.w > 0 ? imageLayout(natural.w, natural.h, view, zoom, offset.x, offset.y) : null

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[210] flex items-end justify-center sm:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="Cerrar recorte"
        onClick={() => onOpenChange(false)}
      />
      <div className="relative z-10 flex max-h-[min(40rem,100dvh)] w-full min-w-0 flex-col gap-4 overflow-y-auto rounded-t-2xl bg-white px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lg ring-1 ring-foreground/10 sm:mx-4 sm:max-w-sm sm:rounded-2xl">
        <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-muted sm:hidden" />
        <div>
          <p className="text-base font-medium">Recorta el logo</p>
          <p className="mt-1 text-sm text-muted-foreground">Muévelo y el zoom. Queda cuadrado.</p>
        </div>
        <div
          ref={viewRef}
          className="relative mx-auto aspect-square w-[min(100%,280px)] shrink-0 touch-none overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-foreground/10"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {src ? (
            <img
              ref={imgRef}
              src={src}
              alt=""
              draggable={false}
              className="absolute max-w-none select-none"
              style={
                layout
                  ? { left: layout.left, top: layout.top, width: layout.width, height: layout.height }
                  : undefined
              }
              onLoad={(event) => {
                setNatural({
                  w: event.currentTarget.naturalWidth,
                  h: event.currentTarget.naturalHeight,
                })
              }}
              onError={() => toast.error("No se pudo abrir esa imagen")}
            />
          ) : null}
        </div>
        <label className="block space-y-1">
          <span className="text-sm text-muted-foreground">Zoom</span>
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            className="h-11 w-full accent-primary"
            onChange={(event) => {
              const next = Number(event.target.value)
              setZoom(next)
              setOffset((current) =>
                natural.w ? clampPan(natural.w, natural.h, view, next, current.x, current.y) : current
              )
            }}
          />
        </label>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" className="min-h-11" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" className="min-h-11" pending={exporting} onClick={() => void confirm()}>
            Usar recorte
          </Button>
        </div>
      </div>
    </div>
  )
}
