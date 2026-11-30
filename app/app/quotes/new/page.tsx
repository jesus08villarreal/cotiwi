"use client"

import { useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { PagePending } from "@/components/ui/spinner"
import { createClient } from "@/lib/supabase/client"
import { createDraftQuote } from "@/lib/quotes/create-draft"
import { scheduleDiscardEmptyQuote } from "@/lib/quotes/empty-draft"

let creating: Promise<string> | null = null
let creatingAt = 0

export default function NewQuotePage() {
  const router = useRouter()
  const createdId = useRef<string | null>(null)
  const navigated = useRef(false)

  useEffect(() => {
    let cancelled = false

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
        const fresh = !creating || Date.now() - creatingAt > 2500
        if (fresh) {
          creatingAt = Date.now()
          creating = createDraftQuote(supabase, user.id).then((quote) => quote.id)
        }
        const id = await creating
        createdId.current = id
        if (cancelled) return
        navigated.current = true
        router.replace(`/app/quotes/${id}`)
      } catch (error) {
        if (cancelled) return
        toast.error(error instanceof Error ? error.message : "No se pudo crear la cotización")
        router.replace("/app")
      }
    }

    void run()
    return () => {
      cancelled = true
      const id = createdId.current
      if (id && !navigated.current) {
        const supabase = createClient()
        scheduleDiscardEmptyQuote(id, () => {
          void supabase.from("quotes").delete().eq("id", id)
        })
      }
    }
  }, [router])

  return <PagePending label="Creando cotización…" />
}
