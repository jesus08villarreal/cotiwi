"use client"

import { ProductPicker } from "@/components/products/product-picker"
import type { Product } from "@/lib/products"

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
  return (
    <ProductPicker
      value={value}
      products={products}
      unitPrice={unitPrice}
      saving={saving}
      loading={loading}
      onChange={onChange}
      onPick={onPick}
      onSave={onSave}
      onAdvance={onAdvance}
      placeholder={placeholder}
      triggerClassName={inputClassName}
      fieldKey={fieldKey}
    />
  )
}
