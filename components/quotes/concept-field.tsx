"use client"

import { useEffect, useId, useRef, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { formatMxn } from "@/lib/money"
import { isNewProductName, matchProducts, type Product } from "@/lib/products"
import { cn } from "cn"

export function ConceptField({
  value,
  products,
  saving,
  onChange,
  onPick,
  onSave,
  onKeyDown,
  placeholder = "Concepto",
  inputClassName,
}: {
  value: string
  products: Product[]
  saving?: boolean
  onChange: (value: string) => void
  onPick: (product: Product) => void
  onSave: () => void
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void
  placeholder?: string
  inputClassName?: string
}) {
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const matches = matchProducts(products, value)
  const canSave = isNewProductName(products, value)
  const show = open && (matches.length > 0 || canSave)

  useEffect(() => {
    if (!open) return
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", onPointer)
    return () => document.removeEventListener("mousedown", onPointer)
  }, [open])

  useEffect(() => {
    setActive(0)
  }, [value])

  function apply(product: Product) {
    onPick(product)
    setOpen(false)
  }

  return (
    <div ref={rootRef} className="relative">
      <Input
        value={value}
        role="combobox"
        aria-expanded={show}
        aria-controls={listId}
        aria-autocomplete="list"
        placeholder={placeholder}
        className={inputClassName}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          onChange(event.target.value)
          setOpen(true)
        }}
        onKeyDown={(event) => {
          if (!show) {
            onKeyDown?.(event)
            return
          }
          if (event.key === "ArrowDown") {
            event.preventDefault()
            setActive((current) => Math.min(current + 1, matches.length - 1 + (canSave ? 1 : 0)))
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
          if (event.key === "Enter" && matches[active]) {
            event.preventDefault()
            apply(matches[active])
            return
          }
          onKeyDown?.(event)
        }}
      />
      {show ? (
        <div
          id={listId}
          role="listbox"
          className="absolute z-50 mt-1 max-h-56 w-full overflow-y-auto rounded-xl bg-popover p-1 shadow-md ring-1 ring-foreground/10"
        >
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
                "mt-0.5 h-11 w-full justify-start px-3 text-sm",
                active === matches.length && "bg-accent"
              )}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onSave()}
            >
              Guardar en productos
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
