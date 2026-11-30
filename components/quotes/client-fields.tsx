"use client"

import { useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from "react"
import { XIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { CATALOG_PICK_LIMIT, CatalogSheet, CatalogTrigger } from "@/components/quotes/catalog-sheet"
import { createClient as createBrowserClient } from "@/lib/supabase/client"
import {
  clientToQuotePatch,
  createClient,
  findClientByName,
  listClients,
  matchClients,
  type Client,
} from "@/lib/clients"
import type { Quote } from "@/lib/quotes/types"

export type ClientFieldsHandle = {
  commit: () => Promise<boolean>
}

type Props = {
  quote: Quote
  onChange: (patch: Partial<Quote>) => void
  onCommitted?: () => void
  ref?: Ref<ClientFieldsHandle>
}

function secondaryLine(client: Pick<Client, "company_name" | "email" | "phone">): string {
  return [client.company_name, client.email, client.phone].filter((part) => part?.trim()).join(" · ")
}

export function ClientFields({ quote, onChange, onCommitted, ref }: Props) {
  const supabase = useMemo(() => createBrowserClient(), [])
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState("")
  const [sheetOpen, setSheetOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [picking, setPicking] = useState(() => !quote.client_id && !quote.client_name.trim())
  const pendingCommit = useRef(false)
  const closeWaiter = useRef<(() => void) | null>(null)
  const closeFallback = useRef(0)
  const sheetOpenRef = useRef(false)
  sheetOpenRef.current = sheetOpen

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

  const selected = clients.find((client) => client.id === quote.client_id) ?? null
  const showingPicker = picking || (!selected && !quote.client_name.trim())
  const matches = matchClients(clients, query, CATALOG_PICK_LIMIT)
  const customName = query.trim()
  const customLabel =
    customName && !findClientByName(clients, customName) ? `Usar «${customName}»` : null

  function finishClose() {
    window.clearTimeout(closeFallback.current)
    if (pendingCommit.current) {
      pendingCommit.current = false
      setPicking(false)
      onCommitted?.()
    }
    closeWaiter.current?.()
    closeWaiter.current = null
  }

  function closeSheet() {
    if (!sheetOpenRef.current) {
      finishClose()
      return
    }
    setSheetOpen(false)
    window.clearTimeout(closeFallback.current)
    closeFallback.current = window.setTimeout(() => finishClose(), 450)
  }

  function apply(client: Client) {
    onChange(clientToQuotePatch(client))
    setQuery("")
    pendingCommit.current = true
    closeSheet()
  }

  function useTypedName(name: string) {
    const existing = findClientByName(clients, name)
    if (existing) {
      apply(existing)
      return
    }
    onChange({
      client_id: null,
      client_name: name,
      client_email: "",
      client_company: null,
    })
    setQuery("")
    pendingCommit.current = true
    closeSheet()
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
    setSheetOpen(true)
  }

  function waitForClose(): Promise<void> {
    if (!sheetOpenRef.current) return Promise.resolve()
    return new Promise((resolve) => {
      const previous = closeWaiter.current
      closeWaiter.current = () => {
        previous?.()
        resolve()
      }
    })
  }

  async function commit(): Promise<boolean> {
    const name = quote.client_name.trim()
    if (!name) {
      toast.error("Escribe el nombre del cliente")
      setSheetOpen(true)
      return false
    }
    const existing = findClientByName(clients, name)
    if (existing) {
      const closed = waitForClose()
      apply(existing)
      await closed
      return true
    }
    if (quote.client_id && quote.client_name.trim() === name) return true
    setSaving(true)
    try {
      const created = await createClient(supabase, quote.user_id, quote.company_id, { name })
      setClients((current) => [...current, created].sort((a, b) => a.name.localeCompare(b.name, "es")))
      const closed = waitForClose()
      apply(created)
      await closed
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

  return (
    <>
      {showingPicker ? (
        <CatalogTrigger
          label=""
          empty="Nombre"
          open={sheetOpen}
          loading={loading}
          onOpen={() => {
            if (saving) return
            setQuery("")
            setSheetOpen(true)
          }}
          disabled={saving}
          aria-label="Elegir cliente"
        />
      ) : (
        <div className="quote-step-in flex items-start justify-between gap-3">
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
      )}
      <CatalogSheet
        open={sheetOpen}
        onOpenChange={(next) => {
          setSheetOpen(next)
          if (!next && !pendingCommit.current) setQuery("")
        }}
        onOpenChangeComplete={(next) => {
          if (!next) finishClose()
        }}
        title="Cliente"
        searchPlaceholder="Buscar o escribir nombre"
        query={query}
        onQueryChange={setQuery}
        loading={loading}
        hasItems={matches.length > 0}
        empty="No hay coincidencias. Escribe un nombre."
        customLabel={customLabel}
        onCustom={() => useTypedName(customName)}
      >
        {matches.map((client) => (
          <button
            key={client.id}
            type="button"
            className="flex min-h-12 w-full flex-col items-start justify-center rounded-xl px-3 py-2 text-left hover:bg-accent"
            onClick={() => apply(client)}
          >
            <span className="text-base font-medium">{client.name}</span>
            {secondaryLine(client) ? (
              <span className="text-sm text-muted-foreground">{secondaryLine(client)}</span>
            ) : null}
          </button>
        ))}
      </CatalogSheet>
    </>
  )
}
