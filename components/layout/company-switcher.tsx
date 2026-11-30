"use client"

import { usePathname, useRouter } from "next/navigation"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { createClient } from "@/lib/supabase/client"
import { setActiveCompany } from "@/lib/companies"
import { initials } from "@/lib/brand"
import { cn } from "cn"

export type SwitcherCompany = {
  id: string
  name: string
  logoUrl: string | null
  color: string
}

function CompanyMark({
  name,
  logoUrl,
  color,
}: {
  name: string
  logoUrl: string | null
  color: string
}) {
  if (logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logoUrl}
        alt=""
        className="size-7 shrink-0 rounded-md object-contain ring-1 ring-foreground/10"
      />
    )
  }
  return (
    <span
      className="flex size-7 shrink-0 items-center justify-center rounded-md text-[10px] font-semibold text-white"
      style={{ backgroundColor: color }}
    >
      {initials(name)}
    </span>
  )
}

export function CompanySwitcher({
  userId,
  companies,
  activeId,
}: {
  userId: string
  companies: SwitcherCompany[]
  activeId: string | null
}) {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()

  if (companies.length === 0) return null

  const active = companies.find((company) => company.id === activeId) ?? companies[0]

  if (companies.length === 1) {
    return (
      <div className="flex min-h-11 min-w-0 max-w-full items-center gap-2 px-1">
        <CompanyMark name={active.name} logoUrl={active.logoUrl} color={active.color} />
        <span className="truncate text-sm font-medium">{active.name}</span>
      </div>
    )
  }

  function onSelect(id: string) {
    if (id === active.id) return
    const leaveQuote = pathname.startsWith("/app/quotes")
    void setActiveCompany(supabase, userId, id)
      .then(() => {
        if (leaveQuote) router.push("/app")
        else router.refresh()
      })
      .catch((error: unknown) => {
        toast.error(error instanceof Error ? error.message : "No se pudo cambiar de negocio")
      })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            className="h-11 w-full min-w-0 max-w-full justify-start gap-2 px-2"
            aria-label={`Negocio activo: ${active.name}`}
          />
        }
      >
        <CompanyMark name={active.name} logoUrl={active.logoUrl} color={active.color} />
        <span className="min-w-0 flex-1 truncate text-left text-sm font-medium">{active.name}</span>
        <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        side="bottom"
        sideOffset={6}
        className="z-[60] w-[min(18rem,calc(100vw-1.5rem))] min-w-[min(18rem,calc(100vw-1.5rem))] max-w-[calc(100vw-1.5rem)] overflow-x-visible"
      >
        {companies.map((company) => {
          const selected = company.id === active.id
          return (
            <DropdownMenuItem
              key={company.id}
              className="min-h-11 gap-2"
              onClick={() => onSelect(company.id)}
            >
              <CompanyMark name={company.name} logoUrl={company.logoUrl} color={company.color} />
              <span className="min-w-0 flex-1 truncate">{company.name}</span>
              <CheckIcon className={cn("size-4 shrink-0", selected ? "opacity-100" : "opacity-0")} />
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
