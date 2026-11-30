"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { PlusIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { createDraftQuote } from "@/lib/quotes/create-draft"
import { shouldReuseEmptyDraft } from "@/lib/quotes/empty-draft"
import { useEmptyDraftEditor } from "@/components/quotes/empty-draft-editor"
import { cn } from "cn"

export function NewQuoteButton({
  label = "Crear cotización",
  className,
}: {
  label?: string
  className?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const { emptyDraftId } = useEmptyDraftEditor()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(false)
  }, [pathname])

  async function onClick() {
    if (loading) return
    if (shouldReuseEmptyDraft(pathname, emptyDraftId)) return
    setLoading(true)
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.replace("/login")
        return
      }
      const quote = await createDraftQuote(supabase, user.id)
      router.push(`/app/quotes/${quote.id}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo crear la cotización")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      type="button"
      onClick={() => void onClick()}
      pending={loading}
      className={cn("min-h-11", className)}
    >
      <PlusIcon />
      {label}
    </Button>
  )
}
