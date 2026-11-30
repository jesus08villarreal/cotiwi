"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import { PlusIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ClientFieldsGrid, type ClientFormValue } from "@/components/clients/client-form"
import { createClient as createBrowserClient } from "@/lib/supabase/client"
import {
  clientToQuotePatch,
  createClient,
  listClients,
  matchClients,
  type Client,
} from "@/lib/clients"
import { cn } from "cn"
import type { Quote } from "@/lib/quotes/types"

type Props = {
  quote: Quote
  onChange: (patch: Partial<Quote>) => void
}

const emptyDraft: ClientFormValue = { name: "", company_name: "", email: "", phone: "" }

function secondaryLine(client: Pick<Client, "company_name" | "email" | "phone">): string {
  return [client.company_name, client.email, client.phone].filter((part) => part?.trim()).join(" · ")
}

export function ClientFields({ quote, onChange }: Props) {
  const supabase = useMemo(() => createBrowserClient(), [])
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [picking, setPicking] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [draft, setDraft] = useState<ClientFormValue>(emptyDraft)
  const [saving, setSaving] = useState(false)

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
  const hasSnapshot = Boolean(
    quote.client_name.trim() || quote.client_email.trim() || quote.client_company?.trim()
  )
  const showingPicker = picking || (!selected && !hasSnapshot)
  const matches = matchClients(clients, query)
  const showList = open && !loading && (matches.length > 0 || clients.length === 0)

  function apply(client: Client) {
    onChange(clientToQuotePatch(client))
    setPicking(false)
    setQuery("")
    setOpen(false)
  }

  function clear() {
    onChange({
      client_id: null,
      client_name: "",
      client_email: "",
      client_company: null,
    })
    setPicking(true)
    setQuery("")
  }

  async function saveNew() {
    if (!draft.name.trim()) {
      toast.error("Escribe el nombre del cliente")
      return
    }
    setSaving(true)
    try {
      const created = await createClient(supabase, quote.user_id, quote.company_id, draft)
      setClients((current) => [...current, created].sort((a, b) => a.name.localeCompare(b.name, "es")))
      apply(created)
      setCreateOpen(false)
      setDraft(emptyDraft)
      toast.success("Cliente guardado")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar el cliente")
    } finally {
      setSaving(false)
    }
  }

  const displayName = selected?.name ?? quote.client_name
  const displayMeta = selected
    ? secondaryLine(selected)
    : secondaryLine({
        company_name: quote.client_company,
        email: quote.client_email || null,
        phone: null,
      })

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor="client-search">¿A quién se la mandas?</Label>
        <Button
          type="button"
          variant="ghost"
          className="min-h-11 shrink-0 px-2.5"
          onClick={() => {
            setDraft(emptyDraft)
            setCreateOpen(true)
          }}
        >
          <PlusIcon />
          Nuevo
        </Button>
      </div>

      {showingPicker ? (
        <div ref={rootRef} className="relative">
          <Input
            id="client-search"
            value={query}
            role="combobox"
            aria-expanded={showList}
            aria-controls={listId}
            aria-autocomplete="list"
            placeholder={loading ? "Cargando clientes…" : "Busca el cliente o dale a Nuevo"}
            disabled={loading}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value)
              setOpen(true)
              setActive(0)
            }}
            onKeyDown={(event) => {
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
              className="absolute z-50 mt-1 max-h-56 w-full overflow-y-auto rounded-xl bg-popover p-1 shadow-md ring-1 ring-foreground/10"
            >
              {matches.length === 0 ? (
                <p className="px-3 py-3 text-sm text-muted-foreground">
                  {clients.length === 0
                    ? "Aún no hay clientes. Mételo con Nuevo."
                    : "Nadie coincide. Mételo con Nuevo."}
                </p>
              ) : (
                matches.map((client, index) => (
                  <button
                    key={client.id}
                    type="button"
                    role="option"
                    aria-selected={index === active}
                    className={cn(
                      "flex min-h-11 w-full flex-col items-start justify-center rounded-lg px-3 py-1.5 text-left text-sm hover:bg-accent",
                      index === active && "bg-accent"
                    )}
                    onMouseEnter={() => setActive(index)}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => apply(client)}
                  >
                    <span className="font-medium">{client.name}</span>
                    {secondaryLine(client) ? (
                      <span className="text-xs text-muted-foreground">{secondaryLine(client)}</span>
                    ) : null}
                  </button>
                ))
              )}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="truncate font-medium">{displayName || "Cliente"}</p>
            {displayMeta ? (
              <p className="truncate text-sm text-muted-foreground">{displayMeta}</p>
            ) : (
              <p className="text-sm text-muted-foreground">Sin correo ni empresa</p>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="min-h-11 flex-1 sm:flex-none"
              onClick={() => {
                setPicking(true)
                setQuery("")
                setOpen(true)
              }}
            >
              Cambiar
            </Button>
            <Button type="button" variant="ghost" className="min-h-11 flex-1 sm:flex-none" onClick={clear}>
              Quitar
            </Button>
          </div>
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Nuevo cliente</DialogTitle>
            <DialogDescription>Se guarda en este negocio y queda en la cotización.</DialogDescription>
          </DialogHeader>
          <ClientFieldsGrid value={draft} onChange={setDraft} autoFocus />
          <DialogFooter>
            <Button type="button" variant="outline" disabled={saving} onClick={() => setCreateOpen(false)}>
              Cancelar
            </Button>
            <Button type="button" pending={saving} onClick={() => void saveNew()}>
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
