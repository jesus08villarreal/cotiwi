"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ChevronDownIcon } from "lucide-react"
import { toast } from "sonner"
import { LogoSquare } from "@/components/brand/logo-square"
import { ChoiceRow, ChoiceSheet } from "@/components/quotes/catalog-sheet"
import { Spinner } from "@/components/ui/spinner"
import { createClient } from "@/lib/supabase/client"
import { setActiveCompany } from "@/lib/companies"
import { companyDisplayName } from "@/lib/brand"
import { refreshApp } from "@/lib/refresh-app"

export type SwitcherCompany = {
  id: string
  name: string
  logoUrl: string | null
  color: string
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
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [optimisticId, setOptimisticId] = useState<string | null>(null)
  const selectedId = optimisticId && optimisticId !== activeId ? optimisticId : activeId

  if (companies.length === 0) return null

  const selected =
    companies.find((company) => company.id === selectedId) ??
    companies.find((company) => company.id === activeId) ??
    companies[0]
  const selectedName = companyDisplayName(selected.name)
  const detailsHref = `/app/companies/${selected.id}`

  async function onSelect(id: string) {
    if (id === selected.id) {
      setOpen(false)
      router.push(`/app/companies/${id}`)
      return
    }
    if (pending) return
    setOpen(false)
    setOptimisticId(id)
    setPending(true)
    try {
      await setActiveCompany(supabase, userId, id)
      if (pathname.startsWith("/app/quotes")) {
        router.push("/app")
      }
      await refreshApp(() => router.refresh())
    } catch (error: unknown) {
      setOptimisticId(null)
      toast.error(error instanceof Error ? error.message : "No se pudo cambiar de negocio")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex min-w-0 items-center gap-0.5">
      <Link
        href={detailsHref}
        className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
        aria-label={`Negocio ${selectedName}. Abrir ficha`}
        title={selectedName}
      >
        <LogoSquare src={selected.logoUrl} name={selectedName} color={selected.color} />
        <span className="min-w-0 truncate text-sm font-medium">{selectedName}</span>
      </Link>
      {companies.length > 1 ? (
        <>
          <button
            type="button"
            disabled={pending}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-label="Cambiar negocio"
            className="flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
            onClick={() => setOpen(true)}
          >
            {pending ? (
              <Spinner className="size-4 text-muted-foreground" />
            ) : (
              <ChevronDownIcon className="size-4 text-muted-foreground" />
            )}
          </button>
          <ChoiceSheet open={open} onOpenChange={setOpen} title="Negocio">
            {companies.map((company) => {
              const name = companyDisplayName(company.name)
              const isActive = company.id === selected.id
              return (
                <ChoiceRow key={company.id} selected={isActive} onClick={() => void onSelect(company.id)}>
                  <span className="flex items-center gap-2">
                    <LogoSquare src={company.logoUrl} name={name} color={company.color} />
                    <span className="whitespace-normal break-words">{name}</span>
                  </span>
                </ChoiceRow>
              )
            })}
          </ChoiceSheet>
        </>
      ) : null}
    </div>
  )
}
