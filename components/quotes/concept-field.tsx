"use client"

import { CatalogTrigger } from "@/components/quotes/catalog-sheet"

export function ConceptField({
  value,
  loading,
  open,
  onOpen,
  placeholder = "Concepto",
  inputClassName,
  fieldKey,
}: {
  value: string
  loading?: boolean
  open?: boolean
  onOpen: () => void
  placeholder?: string
  inputClassName?: string
  fieldKey?: string
}) {
  return (
    <CatalogTrigger
      label={value}
      empty={placeholder}
      open={open}
      loading={loading}
      onOpen={onOpen}
      className={inputClassName}
      data-item-field={fieldKey}
      aria-label={placeholder}
    />
  )
}
