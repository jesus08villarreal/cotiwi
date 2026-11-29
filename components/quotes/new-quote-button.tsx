"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { PlusIcon, Loader2Icon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { createDraftQuote } from "@/lib/quotes/create-draft"

export function NewQuoteButton({ label = "Crear cotización" }: { label?: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function onClick() {
    setLoading(true)
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      router.replace("/login")
      return
    }
    try {
      const quote = await createDraftQuote(supabase, user.id)
      router.push(`/app/quotes/${quote.id}`)
    } catch (error) {
      setLoading(false)
      toast.error(error instanceof Error ? error.message : "No se pudo crear la cotización")
    }
  }

  return (
    <Button type="button" onClick={() => void onClick()} disabled={loading}>
      {loading ? <Loader2Icon className="animate-spin" /> : <PlusIcon />}
      {label}
    </Button>
  )
}
