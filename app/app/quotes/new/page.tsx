"use client"

import { useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { createDraftQuote } from "@/lib/quotes/create-draft"

export default function NewQuotePage() {
  const router = useRouter()
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true

    async function run() {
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
        router.replace(`/app/quotes/${quote.id}`)
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "No se pudo crear la cotización")
        router.replace("/app")
      }
    }

    void run()
  }, [router])

  return <p className="text-sm text-muted-foreground">Creando cotización…</p>
}
