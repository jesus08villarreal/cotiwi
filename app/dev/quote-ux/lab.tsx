"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  CATALOG_PICK_LIMIT,
  CatalogSheet,
  CatalogTrigger,
  ChoiceRow,
  ChoiceSheet,
} from "@/components/quotes/catalog-sheet"
import { ItemsTable } from "@/components/quotes/items-table"
import { QuoteFlowStepper } from "@/components/quotes/quote-flow-stepper"
import { TaxRateBar } from "@/components/quotes/tax-rate-bar"
import { TotalsPanel } from "@/components/quotes/totals-panel"
import { findClientByName, matchClients, type Client } from "@/lib/clients"
import { calculateTotals } from "@/lib/quotes/calculations"
import { canOpenQuoteFlowStep, type QuoteFlowStep } from "@/lib/quotes/flow"
import { scrollQuoteToTop } from "@/lib/quotes/motion"
import type { Product } from "@/lib/products"
import type { Quote, QuoteItem } from "@/lib/quotes/types"

const now = "2026-11-30T00:00:00.000Z"

const catalog: Product[] = [
  {
    id: "p1",
    company_id: "c1",
    user_id: "u1",
    name: "Balatas delanteras",
    description: "Aveo 2015",
    unit_price: 450,
    created_at: now,
    updated_at: now,
  },
  {
    id: "p2",
    company_id: "c1",
    user_id: "u1",
    name: "Aceite 5W30",
    description: null,
    unit_price: 280,
    created_at: now,
    updated_at: now,
  },
  {
    id: "p3",
    company_id: "c1",
    user_id: "u1",
    name: "Mano de obra",
    description: "Cambio de balatas",
    unit_price: 350,
    created_at: now,
    updated_at: now,
  },
]

const clients: Client[] = [
  {
    id: "cl1",
    company_id: "c1",
    user_id: "u1",
    name: "Ana López",
    company_name: "Café Aurora",
    email: "ana@aurora.mx",
    phone: "81 1111 1111",
    created_at: now,
    updated_at: now,
  },
  {
    id: "cl2",
    company_id: "c1",
    user_id: "u1",
    name: "Luis Pérez",
    company_name: "Taller Norte",
    email: null,
    phone: null,
    created_at: now,
    updated_at: now,
  },
]

const starterItem: QuoteItem = {
  id: "lab-item-1",
  quote_id: "q1",
  position: 0,
  concept: "",
  description: null,
  quantity: 1,
  unit_price: 0,
  line_total: 0,
  created_at: now,
  updated_at: now,
}

export function QuoteUxLab() {
  const [step, setStep] = useState<QuoteFlowStep>("client")
  const [query, setQuery] = useState("")
  const [clientName, setClientName] = useState("")
  const [openClients, setOpenClients] = useState(false)
  const [products, setProducts] = useState(catalog)
  const [items, setItems] = useState<QuoteItem[]>([starterItem])
  const [taxRate, setTaxRate] = useState(16)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [alertOpen, setAlertOpen] = useState(false)
  const [confirmFinal, setConfirmFinal] = useState(false)
  const [markedFinal, setMarkedFinal] = useState(false)
  const [discountOpen, setDiscountOpen] = useState(false)
  const [discountType, setDiscountType] = useState<"percent" | "amount" | "none">("none")
  const [loadingClients, setLoadingClients] = useState(true)
  const [loadingProducts, setLoadingProducts] = useState(true)
  const stepTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pendingClient = useRef(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setLoadingClients(false), 700)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (step !== "items") return
    setLoadingProducts(true)
    const timer = window.setTimeout(() => setLoadingProducts(false), 700)
    return () => window.clearTimeout(timer)
  }, [step])

  const matches = matchClients(clients, query, CATALOG_PICK_LIMIT)
  const customName = query.trim()
  const customLabel =
    customName && !findClientByName(clients, customName) ? `Usar «${customName}»` : null
  const totals = calculateTotals(items, "none", 0, taxRate)
  const quote = {
    id: "q1",
    tax_rate: taxRate,
    subtotal: totals.subtotal,
    discount_amount: totals.discount_amount,
    tax_amount: totals.tax_amount,
    total: totals.total,
  } as Quote

  function showStep(next: QuoteFlowStep) {
    if (stepTimer.current) {
      clearTimeout(stepTimer.current)
      stepTimer.current = null
    }
    setStep(next)
    scrollQuoteToTop()
  }

  function afterClientPicked(name: string) {
    setClientName(name)
    setQuery("")
    pendingClient.current = true
    setOpenClients(false)
  }

  return (
    <div className="mx-auto min-h-svh max-w-[390px] space-y-4 bg-background px-3 py-4 pb-36">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">Cotización</p>
          <h1 className="text-2xl font-semibold tracking-tight">Q-0001</h1>
          {markedFinal ? <p className="quote-step-in mt-1 text-sm font-medium">Final</p> : null}
        </div>
        <Button type="button" variant="secondary" className="min-h-11 shrink-0" onClick={() => setConfirmFinal(true)}>
          Marcar como final
        </Button>
      </div>

      <QuoteFlowStepper
        step={step}
        canOpen={(next) => canOpenQuoteFlowStep(next, clientName, items)}
        onChange={showStep}
      />

      {step === "client" ? (
        <div key="client" className="quote-step-in space-y-3">
          <h2 className="text-[1.65rem] font-semibold leading-tight tracking-tight">¿A quién se la mandas?</h2>
          <CatalogTrigger
            label=""
            empty="Nombre"
            open={openClients}
            loading={loadingClients}
            onOpen={() => {
              setQuery("")
              setOpenClients(true)
            }}
            aria-label="Elegir cliente"
          />
          <CatalogSheet
            open={openClients}
            onOpenChange={setOpenClients}
            onOpenChangeComplete={(next) => {
              if (next || !pendingClient.current) return
              pendingClient.current = false
              showStep("items")
            }}
            title="Cliente"
            searchPlaceholder="Buscar o escribir nombre"
            query={query}
            onQueryChange={setQuery}
            loading={loadingClients}
            hasItems={matches.length > 0}
            empty="No hay coincidencias. Escribe un nombre."
            customLabel={customLabel}
            onCustom={() => afterClientPicked(customName)}
          >
            {matches.map((client) => (
              <button
                key={client.id}
                type="button"
                className="flex min-h-12 w-full flex-col items-start justify-center rounded-xl px-3 py-2 text-left hover:bg-accent"
                onClick={() => afterClientPicked(client.name)}
              >
                <span className="text-base font-medium">{client.name}</span>
                {client.company_name ? (
                  <span className="text-sm text-muted-foreground">{client.company_name}</span>
                ) : null}
              </button>
            ))}
          </CatalogSheet>
        </div>
      ) : null}

      {step === "items" ? (
        <div key="items" className="quote-step-in space-y-4">
          {clientName ? <p className="truncate text-base text-muted-foreground">Para {clientName}</p> : null}
          <ItemsTable
            items={items}
            companyId="c1"
            userId="u1"
            products={products}
            loadingProducts={loadingProducts}
            onProductsChange={setProducts}
            onChange={setItems}
            persistProduct={async (input) => {
              const existing = products.find(
                (row) => row.name.trim().toLowerCase() === input.name.trim().toLowerCase()
              )
              return {
                id: existing?.id ?? crypto.randomUUID(),
                company_id: "c1",
                user_id: "u1",
                name: input.name.trim(),
                description: input.description,
                unit_price: input.unit_price,
                created_at: existing?.created_at ?? now,
                updated_at: now,
              }
            }}
            variant="simple"
            hideTitle
          />
          {totals.subtotal > 0 ? <TotalsPanel quote={quote} /> : null}
          <div className="space-y-1.5">
            <p className="text-sm font-medium">Descuento</p>
            <CatalogTrigger
              label={
                discountType === "amount" ? "Monto (MXN)" : discountType === "percent" ? "Porcentaje (%)" : ""
              }
              empty="Tipo de descuento"
              open={discountOpen}
              onOpen={() => setDiscountOpen(true)}
              className="h-11 text-base"
              aria-label="Tipo de descuento"
            />
            <ChoiceSheet open={discountOpen} onOpenChange={setDiscountOpen} title="Descuento">
              <ChoiceRow
                selected={discountType === "percent"}
                onClick={() => {
                  setDiscountType("percent")
                  setDiscountOpen(false)
                }}
              >
                Porcentaje (%)
              </ChoiceRow>
              <ChoiceRow
                selected={discountType === "amount"}
                onClick={() => {
                  setDiscountType("amount")
                  setDiscountOpen(false)
                }}
              >
                Monto (MXN)
              </ChoiceRow>
              <ChoiceRow
                onClick={() => {
                  setDiscountType("none")
                  setDiscountOpen(false)
                }}
              >
                Quitar descuento
              </ChoiceRow>
            </ChoiceSheet>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" className="min-h-11" onClick={() => setSheetOpen(true)}>
              Sheet
            </Button>
            <Button type="button" variant="outline" className="min-h-11" onClick={() => setDialogOpen(true)}>
              Diálogo
            </Button>
            <Button type="button" variant="outline" className="min-h-11" onClick={() => setAlertOpen(true)}>
              Alerta
            </Button>
          </div>
        </div>
      ) : null}

      {step === "pdf" ? (
        <div key="pdf" className="quote-step-in space-y-3">
          {clientName ? <p className="truncate text-base text-muted-foreground">Para {clientName}</p> : null}
          <div className="rounded-2xl bg-white px-4 py-8 text-center ring-1 ring-foreground/10">
            <p className="text-lg font-semibold tracking-tight">Q-0001</p>
            <p className="mt-1 text-sm text-muted-foreground">Vista del PDF. Compártela cuando esté lista.</p>
          </div>
        </div>
      ) : null}

      <div
        data-editor-footer
        className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[390px] border-t bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] [[data-keyboard]_&]:hidden"
      >
        {step !== "client" ? (
          <div className="mb-2">
            <TaxRateBar taxRate={taxRate} total={totals.total} onChange={setTaxRate} />
          </div>
        ) : null}
        <Button
          type="button"
          className="w-full min-h-11"
          onClick={() => {
            if (step === "client") {
              if (!clientName.trim()) {
                setOpenClients(true)
                return
              }
              showStep("items")
              return
            }
            if (step === "items") {
              showStep("pdf")
              return
            }
            setSheetOpen(true)
          }}
        >
          {step === "client" ? "Siguiente" : step === "items" ? "Ver PDF" : "Compartir"}
        </Button>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Compartir Q-0001</SheetTitle>
            <SheetDescription>Un solo scroll. El pie se queda fijo.</SheetDescription>
          </SheetHeader>
          <SheetBody className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Guarda el PDF o envíalo. Esta hoja no debe empujar la página de atrás.
            </p>
            {Array.from({ length: 8 }, (_, index) => (
              <p key={index} className="rounded-lg bg-muted px-3 py-2 text-sm">
                Renglón {index + 1} para forzar el scroll interno.
              </p>
            ))}
          </SheetBody>
          <SheetFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                toast.success("PDF guardado")
                setSheetOpen(false)
              }}
            >
              Guardar
            </Button>
            <Button
              type="button"
              onClick={() => {
                toast.success("Cotización enviada")
                setSheetOpen(false)
              }}
            >
              Enviar
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent showCloseButton>
          <DialogHeader>
            <DialogTitle>Cambiar estilo</DialogTitle>
            <DialogDescription>El diálogo cabe en 390px y no abre un segundo scroll.</DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">Clásico, Minimal, Bold o Editorial.</p>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmFinal} onOpenChange={setConfirmFinal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Marcar Q-0001 como final?</AlertDialogTitle>
            <AlertDialogDescription>
              La cotización deja de ser borrador. Puedes duplicarla o volverla a borrador después.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setConfirmFinal(false)
                setMarkedFinal(true)
              }}
            >
              Sí, marcar final
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={alertOpen} onOpenChange={setAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar Q-0001?</AlertDialogTitle>
            <AlertDialogDescription>Se borran los conceptos. El número no se reutilizará.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => setAlertOpen(false)}>Sí, borrar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
