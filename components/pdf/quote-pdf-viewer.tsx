"use client"

import { useCallback, useRef, type ReactElement } from "react"
import { PDFViewer, type DocumentProps } from "@react-pdf/renderer"

type Props = {
  document: ReactElement<DocumentProps>
  width: number
  height: number
}

export function QuotePdfViewer({ document, width, height }: Props) {
  const observerRef = useRef<MutationObserver | null>(null)

  const bindFrame = useCallback((frame: HTMLIFrameElement | null) => {
    observerRef.current?.disconnect()
    observerRef.current = null
    if (!frame) return
    const iframe = frame

    function pinZoom() {
      const src = iframe.getAttribute("src") ?? iframe.src
      if (!src || src === "about:blank") return
      if (src.includes("zoom=100")) return
      const base = src.split("#")[0]
      iframe.setAttribute("src", `${base}#toolbar=0&navpanes=0&scrollbar=0&zoom=100`)
    }

    pinZoom()
    observerRef.current = new MutationObserver(pinZoom)
    observerRef.current.observe(iframe, { attributes: true, attributeFilter: ["src"] })
  }, [])

  return (
    <PDFViewer
      innerRef={bindFrame}
      showToolbar={false}
      width={width}
      height={height}
      className="block border-0 bg-white"
    >
      {document}
    </PDFViewer>
  )
}
