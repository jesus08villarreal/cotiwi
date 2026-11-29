"use client"

import { useState } from "react"
import { SparklesIcon, Loader2Icon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { suggestItems } from "@/lib/ai/suggest-items"
import type { SuggestedItem } from "@/lib/quotes/types"

type Props = {
  brief: string
  quoteId: string
  onItems: (items: SuggestedItem[]) => void
}

export function AiSuggestButton({ brief, quoteId, onItems }: Props) {
  const [loading, setLoading] = useState(false)

  async function onClick() {
    if (!brief.trim()) {
      toast.error("Describe el trabajo para sugerir un desglose")
      return
    }
    setLoading(true)
    try {
      const result = await suggestItems(brief, quoteId)
      onItems(result.items)
      toast.success("Se agregaron ítems sugeridos. Completa los precios.")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo sugerir el desglose")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button type="button" variant="outline" onClick={onClick} disabled={loading}>
      {loading ? <Loader2Icon className="animate-spin" /> : <SparklesIcon />}
      Sugerir desglose
    </Button>
  )
}
