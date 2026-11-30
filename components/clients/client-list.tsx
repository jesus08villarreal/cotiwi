"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { buttonVariants } from "@/components/ui/button"
import type { Client } from "@/lib/clients"
import { cn } from "cn"

export function ClientList({ clients }: { clients: Client[] }) {
  const [query, setQuery] = useState("")
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return clients
    return clients.filter((client) => {
      const hay = `${client.name} ${client.company_name ?? ""} ${client.email ?? ""} ${client.phone ?? ""}`.toLowerCase()
      return hay.includes(q)
    })
  }, [clients, query])

  const groups = useMemo(() => {
    const buckets = new Map<string, Client[]>()
    for (const client of visible) {
      const letter = (client.name.trim()[0] ?? "#").toUpperCase()
      const key = /[A-ZÁÉÍÓÚÑ]/.test(letter) ? letter : "#"
      const current = buckets.get(key) ?? []
      current.push(client)
      buckets.set(key, current)
    }
    return [...buckets.entries()].sort(([a], [b]) => a.localeCompare(b, "es"))
  }, [visible])

  return (
    <div className="space-y-4">
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Buscar por nombre, empresa o teléfono"
      />
      {visible.length === 0 ? (
        <div className="overflow-hidden rounded-3xl bg-white ring-1 ring-foreground/10">
          <div className="h-1.5 bg-primary" />
          <div className="px-6 py-16 text-center">
            <h2 className="text-lg font-medium tracking-tight">
              {clients.length === 0 ? "Aún no hay clientes" : "Nadie coincide"}
            </h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
              {clients.length === 0
                ? "Cuando te pidan una cotización, el cliente ya está. Agrégalos aquí."
                : "Prueba otro nombre, empresa o teléfono."}
            </p>
            {clients.length === 0 ? (
              <Link href="/app/clients/new" className={cn(buttonVariants(), "mt-5 min-h-11")}>
                Agregar cliente
              </Link>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map(([letter, rows]) => (
            <section key={letter} className="overflow-hidden rounded-3xl bg-white ring-1 ring-foreground/10">
              <h2 className="border-b border-foreground/8 px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                {letter}
              </h2>
              <ul>
                {rows.map((client, index) => {
                  const meta = [client.company_name, client.email, client.phone]
                    .filter((part) => part?.trim())
                    .join(" · ")
                  return (
                    <li key={client.id} className={index === 0 ? "" : "border-t border-foreground/8"}>
                      <Link
                        href={`/app/clients/${client.id}`}
                        className="flex min-h-16 flex-col justify-center px-4 py-3 hover:bg-muted/60"
                      >
                        <span className="truncate font-medium">{client.name}</span>
                        {meta ? (
                          <span className="truncate text-sm text-muted-foreground">{meta}</span>
                        ) : (
                          <span className="text-sm text-muted-foreground">Sin datos de contacto</span>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
