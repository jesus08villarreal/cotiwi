"use client"

import { useEffect, useId, useRef, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ComboboxPopup } from "@/components/ui/combobox-popup"
import { formatMxn } from "@/lib/money"
import { isNewProductName, matchProducts, shouldSaveNewProduct, type Product } from "@/lib/products"
import { cn } from "cn"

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
  onKeyDown,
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
  onSave: () => void
  onAdvance?: () => void
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void
  placeholder?: string
  inputClassName?: string
  fieldKey?: string
}) {
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const matches = loading ? [] : matchProducts(products, value)
  const canSave = !loading && isNewProductName(products, value)
  const canPersist = canSave && shouldSaveNewProduct(products, value, unitPrice)
  const optionCount = matches.length + (canSave ? 1 : 0)
  const show = open && !loading && optionCount > 0

  useEffect(() => {
    setActive(0)
  }, [value])

  function apply(product: Product) {
    onPick(product)
    setOpen(false)
    onAdvance?.()
  }

  function persist() {
    onSave()
    setOpen(false)
  }

  function advance() {
    setOpen(false)
    onAdvance?.()
  }

  return (
    <div ref={rootRef} className="relative">
      <Input
        value={value}
        role="combobox"
        aria-expanded={show}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        enterKeyHint="next"
        data-item-field={fieldKey}
        placeholder={loading ? "Cargando catálogo…" : placeholder}
        onFocus={(event) => {
          setOpen(true)
          event.currentTarget.scrollIntoView({ block: "center", inline: "nearest" })
        }}
        className={cn("scroll-mt-20 scroll-mb-4", inputClassName)}
        onChange={(event) => {
          onChange(event.target.value)
          setOpen(true)
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault()
            if (show && matches[active]) {
              apply(matches[active])
              return
            }
            if (show && canPersist && active === matches.length) {
              persist()
              return
            }
            if (show && canSave && active === matches.length) {
              advance()
              return
            }
            advance()
            return
          }
          if (!show) {
            onKeyDown?.(event)
            return
          }
          if (event.key === "ArrowDown") {
            event.preventDefault()
            setActive((current) => Math.min(current + 1, Math.max(optionCount - 1, 0)))
            return
          }
          if (event.key === "ArrowUp") {
            event.preventDefault()
            setActive((current) => Math.max(current - 1, 0))
            return
          }
          if (event.key === "Escape") {
            event.preventDefault()
            setOpen(false)
            return
          }
          onKeyDown?.(event)
        }}
      />
      <ComboboxPopup open={show} anchorRef={rootRef} id={listId} onClose={() => setOpen(false)}>
        {matches.map((product, index) => (
          <button
            key={product.id}
            type="button"
            role="option"
            aria-selected={index === active}
            className={cn(
              "flex min-h-11 w-full flex-col items-start justify-center rounded-lg px-3 py-1.5 text-left text-sm hover:bg-accent",
              index === active && "bg-accent"
            )}
            onMouseEnter={() => setActive(index)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => apply(product)}
          >
            <span className="font-medium">{product.name}</span>
            <span className="text-xs text-muted-foreground">
              {product.description?.trim() ? `${product.description} · ` : ""}
              {formatMxn(product.unit_price)}
            </span>
          </button>
        ))}
        {canSave ? (
          <Button
            type="button"
            variant="ghost"
            pending={saving}
            className={cn(
              "mt-0.5 h-11 w-full justify-start px-3 text-sm whitespace-normal",
              active === matches.length && "bg-accent"
            )}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              if (canPersist) persist()
              else advance()
            }}
          >
            {canPersist
              ? `Guardar «${value.trim()}» en catálogo`
              : `Nuevo · pon el precio`}
          </Button>
        ) : null}
      </ComboboxPopup>
    </div>
  )
}
