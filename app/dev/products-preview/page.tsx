import { Suspense } from "react"
import { notFound } from "next/navigation"
import { ProductsPreviewLab } from "./lab"

export default function ProductsPreviewLabPage() {
  if (process.env.NODE_ENV === "production") notFound()
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Cargando…</p>}>
      <ProductsPreviewLab />
    </Suspense>
  )
}
