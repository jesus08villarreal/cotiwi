"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { useProductInQuote, type Product } from "@/lib/products"

export function UseProductButton({
  userId,
  product,
  variant = "outline",
  className,
  label = "Usar",
}: {
  userId: string
  product: Product
  variant?: "outline" | "default"
  className?: string
  label?: string
}) {
  const router = useRouter()
  const supabase = createClient()
  const [busy, setBusy] = useState(false)

  async function onClick() {
    if (busy) return
    setBusy(true)
    try {
      const quote = await useProductInQuote(supabase, userId, product)
      router.push(`/app/quotes/${quote.id}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo crear la cotización")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      pending={busy}
      className={className}
      aria-label="Usar en cotización"
      onClick={() => void onClick()}
    >
      {label}
    </Button>
  )
}
