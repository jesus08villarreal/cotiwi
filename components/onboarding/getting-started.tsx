"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { CheckIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  dismissGettingStarted,
  readGettingStarted,
  type GettingStartedState,
} from "@/lib/getting-started"
import { PDF_DOWNLOADED_EVENT } from "@/lib/onboarding"
import { cn } from "cn"

type Props = {
  hasBrand: boolean
  hasClient: boolean
  hasItems: boolean
}

export function GettingStarted({ hasBrand, hasClient, hasItems }: Props) {
  const pathname = usePathname()
  const [state, setState] = useState<GettingStartedState>({ dismissed: true, pdf: false })
  const [ready, setReady] = useState(false)

  useEffect(() => {
    function sync() {
      setState(readGettingStarted())
      setReady(true)
    }
    sync()
    window.addEventListener(PDF_DOWNLOADED_EVENT, sync)
    window.addEventListener("storage", sync)
    return () => {
      window.removeEventListener(PDF_DOWNLOADED_EVENT, sync)
      window.removeEventListener("storage", sync)
    }
  }, [])

  if (!ready || state.dismissed) return null
  if (pathname.startsWith("/app/onboarding")) return null
  if (pathname.startsWith("/app/quotes")) return null

  const items = [
    {
      id: "brand",
      label: "Marca",
      done: hasBrand,
      hint: "Nombre y color en Negocios",
      href: "/app/companies",
    },
    {
      id: "client",
      label: "Cliente",
      done: hasClient,
      hint: "Elige o crea uno en Clientes",
      href: "/app/clients",
    },
    {
      id: "items",
      label: "Conceptos",
      done: hasItems,
      hint: "Al menos un concepto con precio",
      href: "/app/quotes/new",
    },
    {
      id: "pdf",
      label: "PDF",
      done: state.pdf,
      hint: "Abre una cotización y pulsa Compartir",
      href: "/app",
    },
  ]
  const remaining = items.filter((item) => !item.done).length
  if (remaining === 0) return null

  return (
    <aside className="fixed right-3 bottom-3 z-20 w-[min(100%-1.5rem,18rem)] rounded-2xl bg-white p-4 shadow-lg ring-1 ring-foreground/10">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium">Primeros pasos</p>
          <p className="text-xs text-muted-foreground">{remaining} para un PDF profesional</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label="Cerrar checklist"
          onClick={() => {
            dismissGettingStarted()
            setState((current) => ({ ...current, dismissed: true }))
          }}
        >
          <XIcon />
        </Button>
      </div>
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item.id} className="flex items-start gap-2 text-sm">
            <span
              className={cn(
                "mt-0.5 flex size-4 items-center justify-center rounded-full",
                item.done ? "bg-primary text-primary-foreground" : "bg-slate-100 text-slate-400"
              )}
            >
              <CheckIcon className="size-3" />
            </span>
            {item.done ? (
              <span>
                <span className="text-muted-foreground line-through">{item.label}</span>
              </span>
            ) : (
              <Link href={item.href} className="min-w-0 hover:underline">
                <span className="font-medium">{item.label}</span>
                <span className="block text-xs text-muted-foreground">{item.hint}</span>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </aside>
  )
}
