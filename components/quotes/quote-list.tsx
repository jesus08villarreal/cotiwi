"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Trash2Icon } from "lucide-react"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import { formatMxn } from "@/lib/money"
import { mapQuoteItem } from "@/lib/quotes/duplicate"
import { QuotePdfShareSheet } from "@/components/pdf/quote-pdf-download"
import { STATUS_LABEL } from "@/lib/quotes/status"
import { AppLogo } from "@/components/brand/app-logo"
import { refreshApp } from "@/lib/refresh-app"
import type { BrandSettings, Quote, QuoteItem, QuoteStatus } from "@/lib/quotes/types"
import { cn } from "cn"

type Filter = "active" | "archived"

export function QuoteList({
  quotes,
  brand,
  businessName,
  logoUrl,
}: {
  quotes: Quote[]
  brand: BrandSettings
  businessName: string
  logoUrl: string | null
}) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("active")
  const [pendingDelete, setPendingDelete] = useState<Quote | null>(null)
  const [shareTarget, setShareTarget] = useState<{ quote: Quote; items: QuoteItem[] } | null>(null)
  const [rows, setRows] = useState(quotes)
  const [quotesProp, setQuotesProp] = useState(quotes)
  const [busy, setBusy] = useState<{ id: string; kind: "share" | "delete" } | null>(null)
  if (quotes !== quotesProp) {
    setQuotesProp(quotes)
    setRows(quotes)
  }

  const visible = rows.filter((quote) => {
    const inFilter =
      filter === "archived" ? quote.status === "archived" : quote.status !== "archived"
    const haystack = `${quote.number} ${quote.client_name} ${quote.client_company ?? ""}`.toLowerCase()
    return inFilter && haystack.includes(query.toLowerCase())
  })

  async function onShare(quote: Quote) {
    setBusy({ id: quote.id, kind: "share" })
    const { data: itemRows, error } = await supabase
      .from("quote_items")
      .select("*")
      .eq("quote_id", quote.id)
      .order("position")
    if (error) {
      setBusy(null)
      toast.error(error.message)
      return
    }
    setBusy(null)
    setShareTarget({ quote, items: (itemRows ?? []).map(mapQuoteItem) })
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    setBusy({ id: pendingDelete.id, kind: "delete" })
    const { error } = await supabase.from("quotes").delete().eq("id", pendingDelete.id)
    if (error) {
      setBusy(null)
      toast.error(error.message)
      return
    }
    setRows((current) => current.filter((row) => row.id !== pendingDelete.id))
    setPendingDelete(null)
    setBusy(null)
    toast.success("Cotización eliminada")
    await refreshApp(() => router.refresh())
  }

  return (
    <div className="space-y-4">
      {rows.length > 0 || query || filter === "archived" ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por número o cliente"
            className="sm:max-w-sm"
          />
          <div className="flex gap-2">
            <Button
              type="button"
              variant={filter === "active" ? "default" : "outline"}
              className="min-h-11 flex-1 sm:flex-none"
              onClick={() => setFilter("active")}
            >
              Activas
            </Button>
            <Button
              type="button"
              variant={filter === "archived" ? "default" : "outline"}
              className="min-h-11 flex-1 sm:flex-none"
              onClick={() => setFilter("archived")}
            >
              Archivadas
            </Button>
          </div>
        </div>
      ) : null}

      {visible.length === 0 ? (
        <div className="overflow-hidden rounded-3xl bg-white ring-1 ring-foreground/10">
          <div className="h-1.5 bg-primary" />
          <div className="px-6 py-16 text-center">
            <AppLogo className="mx-auto mb-4 size-16" alt="" />
            <h2 className="text-lg font-medium tracking-tight">
              {rows.length === 0 ? "El mostrador está vacío" : "Nada coincide"}
            </h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
              {rows.length === 0
                ? "Arma la primera: cliente, piezas, PDF. El IVA 16 % ya va incluido."
                : "Prueba otro cliente, número o cambia el filtro."}
            </p>
            {rows.length === 0 ? (
              <Link href="/app/quotes/new" className={cn(buttonVariants(), "mt-5")}>
                Crear cotización
              </Link>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((quote) => (
            <article key={quote.id} className="rounded-2xl bg-white p-4 ring-1 ring-foreground/10">
              <Link href={`/app/quotes/${quote.id}`} className="block space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold tracking-tight">{quote.number}</p>
                  <StatusBadge status={quote.status} />
                </div>
                <p className="text-sm text-muted-foreground">{quote.client_name || "Sin cliente"}</p>
                <p className="text-lg font-semibold tabular-nums">{formatMxn(quote.total)}</p>
                <p className="text-xs text-muted-foreground">{formatUpdated(quote.updated_at)}</p>
              </Link>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link
                  href={`/app/quotes/${quote.id}`}
                  className={cn(buttonVariants({ variant: "outline" }), "min-h-11")}
                >
                  Abrir
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11"
                  pending={busy?.id === quote.id && busy.kind === "share"}
                  onClick={() => void onShare(quote)}
                >
                  Compartir
                </Button>
              </div>
              <div className="mt-1 flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-11 text-destructive"
                  pending={busy?.id === quote.id && busy.kind === "delete"}
                  onClick={() => setPendingDelete(quote)}
                >
                  <Trash2Icon />
                  Eliminar
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar {pendingDelete?.number}?</AlertDialogTitle>
            <AlertDialogDescription>
              Se borrarán los conceptos. El número no se reutilizará.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(busy)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              pending={busy?.kind === "delete"}
              onClick={() => void confirmDelete()}
            >
              Sí, borrar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {shareTarget ? (
        <QuotePdfShareSheet
          open
          onOpenChange={(open) => {
            if (!open) setShareTarget(null)
          }}
          quote={shareTarget.quote}
          items={shareTarget.items}
          businessName={businessName}
          primaryColor={brand.primary_color}
          logoUrl={logoUrl}
          template={brand.quote_template}
        />
      ) : null}
    </div>
  )
}

function StatusBadge({ status }: { status: QuoteStatus }) {
  const variant = status === "final" ? "default" : status === "archived" ? "outline" : "secondary"
  return <Badge variant={variant}>{STATUS_LABEL[status]}</Badge>
}

function formatUpdated(iso: string) {
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "medium" }).format(new Date(iso))
}
