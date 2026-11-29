"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Quote } from "@/lib/quotes/types"

type Props = {
  quote: Quote
  onChange: (patch: Partial<Quote>) => void
}

export function ClientFields({ quote, onChange }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="client_name">Cliente</Label>
        <Input
          id="client_name"
          value={quote.client_name}
          onChange={(event) => onChange({ client_name: event.target.value })}
          placeholder="Nombre de quien recibe la cotización"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="client_email">Correo</Label>
        <Input
          id="client_email"
          type="email"
          value={quote.client_email}
          onChange={(event) => onChange({ client_email: event.target.value })}
          placeholder="cliente@empresa.mx"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="client_company">Empresa (opcional)</Label>
        <Input
          id="client_company"
          value={quote.client_company ?? ""}
          onChange={(event) => onChange({ client_company: event.target.value || null })}
          placeholder="Empresa"
        />
      </div>
    </div>
  )
}
