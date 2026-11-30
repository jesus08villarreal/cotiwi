"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { buttonVariants } from "@/components/ui/button"
import { UseProductButton } from "@/components/products/use-product-button"
import { formatMxn } from "@/lib/money"
import type { Product } from "@/lib/products"
import { cn } from "cn"

export function ProductList({ products, userId }: { products: Product[]; userId: string }) {
  const [query, setQuery] = useState("")
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return products
    return products.filter((product) => {
      const hay = `${product.name} ${product.description ?? ""}`.toLowerCase()
      return hay.includes(q)
    })
  }, [products, query])

  const groups = useMemo(() => {
    const buckets = new Map<string, Product[]>()
    for (const product of visible) {
      const letter = (product.name.trim()[0] ?? "#").toUpperCase()
      const key = /[A-ZÁÉÍÓÚÑ]/.test(letter) ? letter : "#"
      const current = buckets.get(key) ?? []
      current.push(product)
      buckets.set(key, current)
    }
    return [...buckets.entries()].sort(([a], [b]) => a.localeCompare(b, "es"))
  }, [visible])

  return (
    <div className="space-y-4">
      <Input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Buscar balatas, aceite, mano de obra…"
        autoComplete="off"
        enterKeyHint="search"
        aria-label="Buscar productos"
        className="h-12 text-base"
      />
      {visible.length === 0 ? (
        <div className="overflow-hidden rounded-3xl bg-white ring-1 ring-foreground/10">
          <div className="h-1.5 bg-primary" />
          <div className="px-6 py-16 text-center">
            <h2 className="text-lg font-medium tracking-tight">
              {products.length === 0 ? "Aún no hay productos" : "Nada coincide"}
            </h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
              {products.length === 0
                ? "Concepto y precio. Sin inventario. Los reúsas en cada cotización."
                : "Prueba otro concepto o detalle."}
            </p>
            {products.length === 0 ? (
              <Link href="/app/products/new" className={cn(buttonVariants(), "mt-5 min-h-11")}>
                Agregar producto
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
                {rows.map((product, index) => (
                  <li
                    key={product.id}
                    className={`flex items-center gap-3 px-4 py-3 ${
                      index === 0 ? "" : "border-t border-foreground/8"
                    }`}
                  >
                    <Link href={`/app/products/${product.id}`} className="min-w-0 flex-1 py-0.5">
                      <span className="block text-base font-medium leading-snug break-words">{product.name}</span>
                      {product.description?.trim() ? (
                        <span className="mt-0.5 block text-sm leading-snug text-muted-foreground break-words">
                          {product.description}
                        </span>
                      ) : null}
                      <span className="mt-1 block text-base font-semibold tabular-nums whitespace-nowrap">
                        {formatMxn(product.unit_price)}
                      </span>
                    </Link>
                    <UseProductButton userId={userId} product={product} className="h-11 shrink-0 px-3" />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
