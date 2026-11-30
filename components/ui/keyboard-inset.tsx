"use client"

import { useEffect } from "react"
import { keyboardInset } from "@/lib/combobox-popup"

const VAR = "--keyboard-inset"

export function KeyboardInset() {
  useEffect(() => {
    const root = document.documentElement

    function sync() {
      const vv = window.visualViewport
      const inset = vv ? keyboardInset(window.innerHeight, vv.height, vv.offsetTop) : 0
      root.style.setProperty(VAR, `${inset}px`)
      if (inset > 80) root.setAttribute("data-keyboard", "")
      else root.removeAttribute("data-keyboard")
    }

    sync()
    const vv = window.visualViewport
    vv?.addEventListener("resize", sync)
    vv?.addEventListener("scroll", sync)
    window.addEventListener("resize", sync)
    return () => {
      vv?.removeEventListener("resize", sync)
      vv?.removeEventListener("scroll", sync)
      window.removeEventListener("resize", sync)
      root.style.removeProperty(VAR)
      root.removeAttribute("data-keyboard")
    }
  }, [])

  return null
}
