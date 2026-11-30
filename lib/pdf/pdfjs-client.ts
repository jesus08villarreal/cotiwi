import type { PDFDocumentProxy } from "pdfjs-dist"

let workerReady = false

export async function loadPdfDocument(blob: Blob): Promise<PDFDocumentProxy> {
  const pdfjs = await import("pdfjs-dist")
  if (!workerReady) {
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"
    workerReady = true
  }
  const data = new Uint8Array(await blob.arrayBuffer())
  return pdfjs.getDocument({
    data,
    disableAutoFetch: true,
    disableStream: true,
  }).promise
}

export async function releasePdfDocument(doc: PDFDocumentProxy | null) {
  if (!doc) return
  try {
    await doc.cleanup()
  } catch {
    /* already torn down */
  }
  try {
    await doc.loadingTask.destroy()
  } catch {
    /* already torn down */
  }
}
