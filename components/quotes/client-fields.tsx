"use client"

import { useEffect, useId, useImperativeHandle, useMemo, useRef, useState } from "react"
import { XIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { createClient as createBrowserClient } from "@/lib/supabase/client"
import {
  clientToQuotePatch,
  createClient,
  findClientByName,
  listClients,
  matchClients,
  type Client,
} from "@/lib/clients"
import { cn } from "cn"
import type { Quote } from "@/lib/quotes/types"

export type ClientFieldsHandle = {
  commit: () => Promise<boolean>
}

type Props = {
  quote: Quote
  onChange: (patch: Partial<Quote>) => void
  onCommitted?: () => void
  ref?: React.Ref<ClientFieldsHandle>
}

function secondaryLine(client: Pick<Client, "company_name" | "email" | "phone">): string {
  return [client.company_name, client.email, client.phone].filter((part) => part?.trim()).join(" · ")
}

export function ClientFields({ quote, onChange, onCommitted, ref }: Props) {
  const supabase = useMemo(() => createBrowserClient(), [])
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState(quote.client_name)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [saving, setSaving] = useState(false)
  const [picking, setPicking] = useState(() => !quote.client_id && !quote.client_name.trim())

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    void listClients(supabase, quote.company_id)
      .then((rows) => {
        if (!cancelled) setClients(rows)
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : "No se pudieron cargar los clientes")
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [quote.company_id, supabase])

  useEffect(() => {
    if (!open) return
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", onPointer)
    return () => document.removeEventListener("mousedown", onPointer)
  }, [open])

  const selected = clients.find((client) => client.id === quote.client_id) ?? null
  const showingPicker = picking || (!selected && !quote.client_name.trim())
  const matches = matchClients(clients, query)
  const showList = open && !loading && matches.length > 0

  function apply(client: Client) {
    onChange(clientToQuotePatch(client))
    setQuery(client.name)
    setPicking(false)
    setOpen(false)
    onCommitted?.()
  }

  function typeName(value: string) {
    setQuery(value)
    setOpen(true)
    setActive(0)
    onChange({
      client_id: null,
      client_name: value,
      client_email: "",
      client_company: null,
    })
  }

  function clear() {
    onChange({
      client_id: null,
      client_name: "",
      client_email: "",
      client_company: null,
    })
    setQuery("")
    setPicking(true)
    setOpen(true)
  }

  async function commit(): Promise<boolean> {
    const name = (query || quote.client_name).trim()
    if (!name) {
      toast.error("Escribe el nombre del cliente")
      return false
    }
    const existing = findClientByName(clients, name)
    if (existing) {
      apply(existing)
      return true
    }
    if (quote.client_id && quote.client_name.trim() === name) return true
    setSaving(true)
    try {
      const created = await createClient(supabase, quote.user_id, quote.company_id, { name })
      setClients((current) => [...current, created].sort((a, b) => a.name.localeCompare(b.name, "es")))
      apply(created)
      return true
    } catch {
      onChange({
        client_id: null,
        client_name: name,
        client_email: "",
        client_company: null,
      })
      return true
    } finally {
      setSaving(false)
    }
  }

  useImperativeHandle(ref, () => ({ commit }))

  const displayName = selected?.name ?? quote.client_name
  const displayMeta = selected
    ? secondaryLine(selected)
    : secondaryLine({
        company_name: quote.client_company,
        email: quote.client_email || null,
        phone: null,
      })

  if (!showingPicker) {
    return (
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[1.65rem] font-semibold leading-tight tracking-tight">{displayName}</p>
          {displayMeta ? (
            <p className="mt-1 truncate text-base text-muted-foreground">{displayMeta}</p>
          ) : null}
        </div>
        <Button type="button" variant="ghost" size="icon-lg" className="size-11 shrink-0" onClick={clear} aria-label="Cambiar cliente">
          <XIcon />
        </Button>
      </div>
    )
  }

  return (
    <div ref={rootRef} className="relative">
      <Input
        id="client-search"
        value={query}
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-label="Nombre del cliente"
        placeholder="Nombre"
        disabled={loading || saving}
        autoComplete="off"
        autoFocus
        className="h-14 text-lg"
        onFocus={() => setOpen(true)}
        onChange={(event) => typeName(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !matches[active]) {
            event.preventDefault()
            void commit()
            return
          }
          if (!showList) return
          if (event.key === "ArrowDown") {
            event.preventDefault()
            setActive((current) => Math.min(current + 1, Math.max(matches.length - 1, 0)))
            return
          }
          if (event.key === "ArrowUp") {
            event.preventDefault()
            setActive((current) => Math.max(current - 1, 0))
            return
          }
          if (event.key === "Escape") {
            event.preventDefault()
            setOpen(false)
            return
          }
          if (event.key === "Enter" && matches[active]) {
            event.preventDefault()
            apply(matches[active])
          }
        }}
      />
      {showList ? (
        <div
          id={listId}
          role="listbox"
          className="absolute z-50 mt-2 max-h-64 w-full overflow-y-auto rounded-2xl bg-popover p-1 shadow-md ring-1 ring-foreground/10"
        >
          {matches.map((client, index) => (
            <button
              key={client.id}
              type="button"
              role="option"
              aria-selected={index === active}
              className={cn(
                "flex min-h-12 w-full flex-col items-start justify-center rounded-xl px-3 py-2 text-left hover:bg-accent",
                index === active && "bg-accent"
              )}
              onMouseEnter={() => setActive(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => apply(client)}
            >
              <span className="text-base font-medium">{client.name}</span>
              {secondaryLine(client) ? (
                <span className="text-sm text-muted-foreground">{secondaryLine(client)}</span>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
