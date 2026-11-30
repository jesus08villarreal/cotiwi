"use client"

import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { createPortal } from "react-dom"
import { placeCombobox } from "@/lib/combobox-popup"
import { cn } from "cn"

export function ComboboxPopup({
  open,
  anchorRef,
  id,
  onClose,
  children,
  className,
}: {
  open: boolean
  anchorRef: RefObject<HTMLElement | null>
  id: string
  onClose: () => void
  children: ReactNode
  className?: string
}) {
  const popupRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ top: 0, left: 0, width: 0, maxHeight: 176 })

  useLayoutEffect(() => {
    if (!open) return

    function place() {
      const el = anchorRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const vv = window.visualViewport
      const view = vv
        ? { top: vv.offsetTop, left: vv.offsetLeft, height: vv.height, width: vv.width }
        : { top: 0, left: 0, height: window.innerHeight, width: window.innerWidth }
      setBox(placeCombobox({ top: r.top, left: r.left, bottom: r.bottom, width: r.width }, view))
    }

    place()
    const vv = window.visualViewport
    vv?.addEventListener("resize", place)
    vv?.addEventListener("scroll", place)
    window.addEventListener("resize", place)
    window.addEventListener("scroll", place, true)
    return () => {
      vv?.removeEventListener("resize", place)
      vv?.removeEventListener("scroll", place)
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", place, true)
    }
  }, [open, anchorRef])

  useLayoutEffect(() => {
    if (!open) return

    function onPointer(event: MouseEvent) {
      const target = event.target as Node
      if (anchorRef.current?.contains(target) || popupRef.current?.contains(target)) return
      onClose()
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault()
        onClose()
      }
    }

    document.addEventListener("mousedown", onPointer)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [open, anchorRef, onClose])

  if (!open || typeof document === "undefined") return null

  return createPortal(
    <div
      ref={popupRef}
      id={id}
      role="listbox"
      className={cn(
        "fixed z-[90] overflow-y-auto overscroll-contain rounded-xl bg-popover p-1 shadow-md ring-1 ring-foreground/10",
        className
      )}
      style={{ top: box.top, left: box.left, width: box.width, maxHeight: box.maxHeight }}
    >
      {children}
    </div>,
    document.body
  )
}
