"use client"

import { useState } from "react"
import { ProductForm } from "@/components/products/product-form"
import { ProductList } from "@/components/products/product-list"
import { ItemsTable } from "@/components/quotes/items-table"
import { TaxRateBar } from "@/components/quotes/tax-rate-bar"
import { calculateTotals } from "@/lib/quotes/calculations"
import type { Product } from "@/lib/products"
import type { QuoteItem } from "@/lib/quotes/types"

const now = "2026-11-30T00:00:00.000Z"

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

export function ProductsPreviewLab() {
  const [products, setProducts] = useState(catalog)
  const [items, setItems] = useState<QuoteItem[]>([starterItem])
  const [taxRate, setTaxRate] = useState(16)
  const totals = calculateTotals(items, "none", 0, taxRate)

  return (
    <div className="mx-auto min-h-svh max-w-[390px] space-y-10 bg-slate-100 px-3 py-6 pb-28">
      <div>
        <h1 className="text-lg font-semibold">Lab productos 390px</h1>
        <p className="text-sm text-muted-foreground">Catálogo, alta y conceptos de cotización.</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Catálogo</h2>
        <ProductList products={products} userId="u1" />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Alta</h2>
        <ProductForm userId="u1" companyId="c1" />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Desde cotización</h2>
        <ItemsTable
          items={items}
          companyId="c1"
          userId="u1"
          products={products}
          onProductsChange={setProducts}
          onChange={setItems}
          persistProduct={async (input) => {
            const existing = products.find(
              (row) => row.name.trim().toLowerCase() === input.name.trim().toLowerCase()
            )
            const saved: Product = {
              id: existing?.id ?? crypto.randomUUID(),
              company_id: "c1",
              user_id: "u1",
              name: input.name.trim(),
              description: input.description,
              unit_price: input.unit_price,
              created_at: existing?.created_at ?? now,
              updated_at: now,
            }
            return saved
          }}
          variant="simple"
          hideTitle
        />
      </section>

      <div
        data-editor-footer
        className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[390px] border-t bg-white p-3 [[data-keyboard]_&]:hidden"
      >
        <TaxRateBar taxRate={taxRate} total={totals.total} onChange={setTaxRate} />
      </div>
    </div>
  )
}
