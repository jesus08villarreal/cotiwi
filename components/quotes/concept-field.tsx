"use client"

import { useState } from "react"
import { CATALOG_PICK_LIMIT, CatalogSheet, CatalogTrigger } from "@/components/quotes/catalog-sheet"
import { formatMxn } from "@/lib/money"
import { isNewProductName, matchProducts, shouldSaveNewProduct, type Product } from "@/lib/products"

export function ConceptField({
  value,
  products,
  unitPrice = 0,
  saving,
  loading,
  onChange,
  onPick,
  onSave,
  onAdvance,
  placeholder = "Concepto",
  inputClassName,
  fieldKey,
}: {
  value: string
  products: Product[]
  unitPrice?: number
  saving?: boolean
  loading?: boolean
  onChange: (value: string) => void
  onPick: (product: Product) => void
  onSave: (name: string) => void
  onAdvance?: () => void
  placeholder?: string
  inputClassName?: string
  fieldKey?: string
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const matches = loading ? [] : matchProducts(products, query, CATALOG_PICK_LIMIT)
  const typed = query.trim()
  const canSave = !loading && isNewProductName(products, typed)
  const canPersist = canSave && shouldSaveNewProduct(products, typed, unitPrice)
  const customLabel = canPersist
    ? `Guardar «${typed}» en catálogo`
    : canSave
      ? `Usar «${typed}»`
      : null

  function openSheet() {
    if (loading) return
    setQuery(value)
    setOpen(true)
  }

  function apply(product: Product) {
    onPick(product)
    setOpen(false)
    setQuery("")
    onAdvance?.()
  }

  function useTyped() {
    if (!typed) return
    if (canPersist) onSave(typed)
    else onChange(typed)
    setOpen(false)
    setQuery("")
    onAdvance?.()
  }

  return (
    <>
      <CatalogTrigger
        label={value}
        empty={loading ? "Cargando catálogo…" : placeholder}
        open={open}
        onOpen={openSheet}
        className={inputClassName}
        data-item-field={fieldKey}
        aria-label={placeholder}
      />
      <CatalogSheet
        open={open}
        onOpenChange={setOpen}
        title="Concepto"
        searchPlaceholder="Buscar o escribir concepto"
        query={query}
        onQueryChange={setQuery}
        hasItems={!loading && matches.length > 0}
        empty={loading ? "Cargando catálogo…" : "No hay coincidencias. Escribe un concepto."}
        customLabel={customLabel}
        onCustom={useTyped}
        customPending={saving}
      >
        {matches.map((product) => (
          <button
            key={product.id}
            type="button"
            className="flex min-h-12 w-full flex-col items-start justify-center rounded-xl px-3 py-2 text-left hover:bg-accent"
            onClick={() => apply(product)}
          >
            <span className="text-base font-medium">{product.name}</span>
            <span className="text-sm text-muted-foreground">
              {product.description?.trim() ? `${product.description} · ` : ""}
              {formatMxn(product.unit_price)}
            </span>
          </button>
        ))}
      </CatalogSheet>
    </>
  )
}
