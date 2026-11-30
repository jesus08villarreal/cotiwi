"use client"

import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { createPortal } from "react-dom"
import {
  placeCombobox,
  readFixedOrigin,
  revealField,
  toFixedCss,
  visibleView,
} from "@/lib/combobox-popup"
import { cn } from "cn"

const DROPDOWN_ROOM = 160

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
      const view = visibleView(vv, window.innerHeight, window.innerWidth)
      const laid = placeCombobox(
        { top: r.top, left: r.left, bottom: r.bottom, width: r.width },
        view
      )
      const css = toFixedCss(laid, readFixedOrigin())
      setBox({ top: css.top, left: css.left, width: laid.width, maxHeight: laid.maxHeight })
    }

    function revealThenPlace() {
      const el = anchorRef.current
      if (el) revealField(el, DROPDOWN_ROOM)
      place()
      requestAnimationFrame(place)
    }

    revealThenPlace()
    const later = window.setTimeout(place, 280)
    const vv = window.visualViewport
    vv?.addEventListener("resize", place)
    vv?.addEventListener("scroll", place)
    window.addEventListener("resize", place)
    window.addEventListener("scroll", place, true)
    return () => {
      window.clearTimeout(later)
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
