"use client"

import { useEffect, useId, useRef, useState } from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import { toast } from "sonner"
import { LogoSquare } from "@/components/brand/logo-square"
import { Spinner } from "@/components/ui/spinner"
import { createClient } from "@/lib/supabase/client"
import { setActiveCompany } from "@/lib/companies"
import { companyDisplayName } from "@/lib/brand"
import { refreshApp } from "@/lib/refresh-app"
import { cn } from "cn"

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
  const listId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [optimisticId, setOptimisticId] = useState<string | null>(null)
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 0 })
  const selectedId = optimisticId && optimisticId !== activeId ? optimisticId : activeId

  function placeMenu() {
    const box = triggerRef.current?.getBoundingClientRect()
    if (!box) return
    const width = Math.min(Math.max(16 * 16, 220), window.innerWidth - 24)
    const left = Math.min(Math.max(12, box.left - width + box.width), window.innerWidth - width - 12)
    setMenuPos({ top: box.bottom + 6, left, width })
  }

  useEffect(() => {
    if (!open) return
    function onPointer(event: MouseEvent) {
      const target = event.target as Node
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return
      setOpen(false)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("resize", placeMenu)
    window.addEventListener("scroll", placeMenu, true)
    document.addEventListener("mousedown", onPointer)
    document.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("resize", placeMenu)
      window.removeEventListener("scroll", placeMenu, true)
      document.removeEventListener("mousedown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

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
        <button
          ref={triggerRef}
          type="button"
          disabled={pending}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-label="Cambiar negocio"
          className="flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
          onClick={() => {
            if (open) {
              setOpen(false)
              return
            }
            placeMenu()
            setOpen(true)
          }}
        >
          {pending ? (
            <Spinner className="size-4 text-muted-foreground" />
          ) : (
            <ChevronDownIcon className="size-4 text-muted-foreground" />
          )}
        </button>
      ) : null}
      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={menuRef}
              id={listId}
              role="listbox"
              aria-label="Negocios"
              className="fixed z-[80] max-h-[min(20rem,70dvh)] overflow-y-auto rounded-xl bg-popover p-1 shadow-md ring-1 ring-foreground/10"
              style={{ top: menuPos.top, left: menuPos.left, width: menuPos.width }}
            >
              {companies.map((company) => {
                const name = companyDisplayName(company.name)
                const isActive = company.id === selected.id
                return (
                  <button
                    key={company.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    className={cn(
                      "flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-left text-sm hover:bg-accent",
                      isActive && "bg-primary/10"
                    )}
                    onClick={() => void onSelect(company.id)}
                  >
                    <LogoSquare src={company.logoUrl} name={name} color={company.color} />
                    <span className="min-w-0 flex-1 whitespace-normal break-words">{name}</span>
                    <CheckIcon className={cn("size-4 shrink-0", isActive ? "opacity-100" : "opacity-0")} />
                  </button>
                )
              })}
            </div>,
            document.body
          )
        : null}
    </div>
  )
}
