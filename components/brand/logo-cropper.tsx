"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  LOGO_EXPORT_SIZE,
  LOGO_MIME,
  clampPan,
  cropSourceRect,
  imageLayout,
} from "@/lib/logo-crop"

const VIEW = 280

type Props = {
  file: File | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onCropped: (file: File) => void
}

export function LogoCropperDialog({ file, open, onOpenChange, onCropped }: Props) {
  const imgRef = useRef<HTMLImageElement | null>(null)
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)
  const src = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  const [natural, setNatural] = useState({ w: 0, h: 0 })
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    return () => {
      if (src) URL.revokeObjectURL(src)
    }
  }, [src])

  function setPan(next: { x: number; y: number }) {
    if (!natural.w) return
    setOffset(clampPan(natural.w, natural.h, VIEW, zoom, next.x, next.y))
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!drag.current) return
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
    if (!image || !natural.w) return
    setExporting(true)
    try {
      const { sx, sy, sw, sh } = cropSourceRect(natural.w, natural.h, VIEW, zoom, offset.x, offset.y)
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
    } finally {
      setExporting(false)
    }
  }

  const layout =
    natural.w > 0 ? imageLayout(natural.w, natural.h, VIEW, zoom, offset.x, offset.y) : null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[min(22rem,calc(100vw-1.5rem))]" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Recorta el logo</DialogTitle>
          <DialogDescription>
            Muévelo y ajusta el zoom. Se guarda en cuadrado 512×512, sin estirar.
          </DialogDescription>
        </DialogHeader>
        <div
          className="relative mx-auto touch-none overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-foreground/10"
          style={{ width: VIEW, height: VIEW }}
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
            />
          ) : null}
        </div>
        <label className="block space-y-1">
          <span className="text-xs text-muted-foreground">Zoom</span>
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            className="h-11 w-full accent-teal-800"
            onChange={(event) => {
              const next = Number(event.target.value)
              setZoom(next)
              setOffset((current) =>
                natural.w
                  ? clampPan(natural.w, natural.h, VIEW, next, current.x, current.y)
                  : current
              )
            }}
          />
        </label>
        <DialogFooter>
          <Button type="button" variant="outline" className="min-h-11" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" className="min-h-11" pending={exporting} onClick={() => void confirm()}>
            Usar recorte
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
