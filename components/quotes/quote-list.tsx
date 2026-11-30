"use client"

import { Fragment, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CopyIcon, MoreHorizontalIcon, Share2Icon, Trash2Icon } from "lucide-react"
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import { formatMxn } from "@/lib/money"
import { duplicateQuote, mapQuoteItem } from "@/lib/quotes/duplicate"
import { QuotePdfShareSheet } from "@/components/pdf/quote-pdf-download"
import { STATUS_LABEL } from "@/lib/quotes/status"
import { groupQuotes, type QuoteGroupBy } from "@/lib/quotes/group"
import { AppLogo } from "@/components/brand/app-logo"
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
  const [groupBy, setGroupBy] = useState<QuoteGroupBy>("date")
  const [pendingDelete, setPendingDelete] = useState<Quote | null>(null)
  const [pendingDuplicate, setPendingDuplicate] = useState<Quote | null>(null)
  const [shareTarget, setShareTarget] = useState<{ quote: Quote; items: QuoteItem[] } | null>(null)
  const [rows, setRows] = useState(quotes)
  const [busy, setBusy] = useState<{ id: string; kind: "duplicate" | "share" | "delete" } | null>(null)

  const visible = rows.filter((quote) => {
    const inFilter =
      filter === "archived" ? quote.status === "archived" : quote.status !== "archived"
    const haystack = `${quote.number} ${quote.client_name} ${quote.client_company ?? ""}`.toLowerCase()
    return inFilter && haystack.includes(query.toLowerCase())
  })
  const groups = groupQuotes(visible, groupBy)

  async function onDuplicate(quote: Quote) {
    setBusy({ id: quote.id, kind: "duplicate" })
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setBusy(null)
      return
    }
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
    try {
      const copy = await duplicateQuote(
        supabase,
        quote,
        (itemRows ?? []).map(mapQuoteItem),
        user.id
      )
      toast.success(`Duplicada como ${copy.number}. La copia es borrador.`)
      router.push(`/app/quotes/${copy.id}`)
    } catch (err) {
      setBusy(null)
      toast.error(err instanceof Error ? err.message : "No se pudo duplicar")
    }
  }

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
  }

  return (
    <div className="space-y-4">
      {rows.length > 0 || query || filter === "archived" ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por número, cliente o empresa"
            className="sm:max-w-sm"
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={filter === "active" ? "default" : "outline"}
              className="min-h-11"
              onClick={() => setFilter("active")}
            >
              Activas
            </Button>
            <Button
              type="button"
              variant={filter === "archived" ? "default" : "outline"}
              className="min-h-11"
              onClick={() => setFilter("archived")}
            >
              Archivadas
            </Button>
            <Button
              type="button"
              variant={groupBy === "date" ? "secondary" : "outline"}
              className="min-h-11"
              onClick={() => setGroupBy("date")}
            >
              Por fecha
            </Button>
            <Button
              type="button"
              variant={groupBy === "client" ? "secondary" : "outline"}
              className="min-h-11"
              onClick={() => setGroupBy("client")}
            >
              Por cliente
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
                ? "Arma la primera: cliente, tres piezas, PDF. El IVA 16 % ya va incluido."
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
        <>
          <div className="space-y-6 md:hidden">
            {groups.map((group) => (
              <section key={group.key} className="space-y-3">
                <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  {group.label}
                </h2>
                {group.quotes.map((quote) => (
                  <QuoteCard
                    key={quote.id}
                    quote={quote}
                    busy={busy}
                    onShare={() => void onShare(quote)}
                    onDuplicate={() => setPendingDuplicate(quote)}
                    onDelete={() => setPendingDelete(quote)}
                  />
                ))}
              </section>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-2xl bg-white ring-1 ring-foreground/10 md:block">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-slate-50 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Número</th>
                  <th className="px-4 py-3 font-medium">Cliente</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">Actualizada</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {groups.map((group) => (
                  <Fragment key={group.key}>
                    <tr className="border-t bg-slate-50/80">
                      <td colSpan={6} className="px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                        {group.label}
                      </td>
                    </tr>
                    {group.quotes.map((quote) => (
                      <tr key={quote.id} className="border-t transition-colors hover:bg-slate-50/80">
                        <td className="px-4 py-3 font-medium">
                          <Link href={`/app/quotes/${quote.id}`} className="hover:underline">
                            {quote.number}
                          </Link>
                        </td>
                        <td className="px-4 py-3">{quote.client_name || "Sin cliente"}</td>
                        <td className="px-4 py-3 tabular-nums">{formatMxn(quote.total)}</td>
                        <td className="px-4 py-3">
                          <StatusBadge status={quote.status} />
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {formatUpdated(quote.updated_at)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={<Button variant="ghost" size="icon" className="size-11" aria-label="Acciones" />}
                            >
                              <MoreHorizontalIcon />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem render={<Link href={`/app/quotes/${quote.id}`} />}>
                                Abrir
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setPendingDuplicate(quote)}>
                                <CopyIcon />
                                Duplicar
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => void onShare(quote)}>
                                <Share2Icon />
                                Compartir
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={() => setPendingDelete(quote)}
                              >
                                <Trash2Icon />
                                Eliminar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <AlertDialog
        open={Boolean(pendingDuplicate)}
        onOpenChange={(open) => {
          if (!open) setPendingDuplicate(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Duplicar {pendingDuplicate?.number}?</AlertDialogTitle>
            <AlertDialogDescription>
              Se crea una copia en borrador con nuevo número. La original no cambia.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(busy)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              pending={busy?.kind === "duplicate"}
              onClick={() => {
                const target = pendingDuplicate
                setPendingDuplicate(null)
                if (target) void onDuplicate(target)
              }}
            >
              Duplicar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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
              Se borrarán los ítems. El número no se reutilizará.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(busy)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              pending={busy?.kind === "delete"}
              onClick={() => void confirmDelete()}
            >
              Eliminar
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

function QuoteCard({
  quote,
  busy,
  onShare,
  onDuplicate,
  onDelete,
}: {
  quote: Quote
  busy: { id: string; kind: "duplicate" | "share" | "delete" } | null
  onShare: () => void
  onDuplicate: () => void
  onDelete: () => void
}) {
  return (
    <article className="rounded-2xl bg-white p-4 ring-1 ring-foreground/10">
      <Link href={`/app/quotes/${quote.id}`} className="block space-y-1">
        <div className="flex items-start justify-between gap-2">
          <p className="font-semibold tracking-tight">{quote.number}</p>
          <StatusBadge status={quote.status} />
        </div>
        <p className="text-sm text-muted-foreground">{quote.client_name || "Sin cliente"}</p>
        <p className="text-lg font-semibold tabular-nums">{formatMxn(quote.total)}</p>
        <p className="text-xs text-muted-foreground">{formatUpdated(quote.updated_at)}</p>
      </Link>
      <div className="mt-3 grid grid-cols-3 gap-2">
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
          onClick={onShare}
        >
          Compartir
        </Button>
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          pending={busy?.id === quote.id && busy.kind === "duplicate"}
          onClick={onDuplicate}
        >
          Duplicar
        </Button>
      </div>
      <div className="mt-1 flex justify-end">
        <Button
          type="button"
          variant="ghost"
          className="min-h-11 text-destructive"
          pending={busy?.id === quote.id && busy.kind === "delete"}
          onClick={onDelete}
        >
          <Trash2Icon />
          Eliminar
        </Button>
      </div>
    </article>
  )
}

function StatusBadge({ status }: { status: QuoteStatus }) {
  const variant = status === "final" ? "default" : status === "archived" ? "outline" : "secondary"
  return <Badge variant={variant}>{STATUS_LABEL[status]}</Badge>
}

function formatUpdated(iso: string) {
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "medium" }).format(new Date(iso))
}
