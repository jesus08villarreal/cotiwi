"use client"

import { useRouter } from "next/navigation"
import { Building2Icon } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import { setActiveCompany } from "@/lib/companies"
import type { Company } from "@/lib/quotes/types"

export function CompanySwitcher({
  userId,
  companies,
  activeId,
}: {
  userId: string
  companies: Company[]
  activeId: string | null
}) {
  const router = useRouter()
  const supabase = createClient()

  if (companies.length === 0) return null

  return (
    <Select
      value={activeId ?? companies[0]?.id}
      onValueChange={(value) => {
        if (!value || value === activeId) return
        void setActiveCompany(supabase, userId, value).then(() => {
          router.refresh()
        })
      }}
    >
      <SelectTrigger
        className="h-11 w-full max-w-full min-w-0 border-transparent bg-slate-50 hover:bg-slate-100 focus-visible:border-ring sm:max-w-[14rem]"
      >
        <Building2Icon className="size-3.5 text-teal-800" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="start" className="min-w-48">
        {companies.map((company) => {
          const name = company.name.trim() || "Sin nombre"
          return (
            <SelectItem key={company.id} value={company.id} label={name}>
              {name}
            </SelectItem>
          )
        })}
      </SelectContent>
    </Select>
  )
}
