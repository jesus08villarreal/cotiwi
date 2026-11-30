"use client"

import { useEffect, useRef, useState } from "react"
import { SearchIcon, XIcon } from "lucide-react"
import { CatalogSkeleton } from "@/components/quotes/catalog-sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { formatMxn } from "@/lib/money"
import { findProductByName, isNewProductName, matchProducts, shouldSaveNewProduct, type Product } from "@/lib/products"
import { SHEET_OPEN_GUARD_MS, shouldIgnoreSheetPick } from "@/lib/quotes/motion"
import { cn } from "cn"

export function ProductSheet({
  open,
  onOpenChange,
  onOpenChangeComplete,
  title,
  selectedName = "",
  products,
  unitPrice = 0,
  saving,
  loading,
  pickGuard = false,
  onPick,
  onCustom,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onOpenChangeComplete?: (open: boolean) => void
  title: string
  selectedName?: string
  products: Product[]
  unitPrice?: number
  saving?: boolean
  loading?: boolean
  pickGuard?: boolean
  onPick: (product: Product) => void
  onCustom: (name: string, persist: boolean) => void
}) {
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState("")
  const [picksReady, setPicksReady] = useState(true)
  const openedAt = useRef(0)
  const closingRef = useRef(false)
  const matches = loading ? [] : matchProducts(products, query, Math.max(products.length, 1))
  const typed = query.trim()
  const exact = findProductByName(products, typed)
  const canSave = !loading && isNewProductName(products, typed)
  const canPersist = canSave && shouldSaveNewProduct(products, typed, unitPrice)
  const customLabel = canPersist
    ? `Guardar «${typed}» en catálogo`
    : canSave
      ? `Usar «${typed}»`
      : null

  useEffect(() => {
    if (!open) {
      setSearching(false)
      setQuery("")
      setPicksReady(true)
      return
    }
    closingRef.current = false
    openedAt.current = typeof performance !== "undefined" ? performance.now() : Date.now()
    setSearching(false)
    setQuery("")
    if (!pickGuard) {
      setPicksReady(true)
      return
    }
    setPicksReady(false)
    const timer = window.setTimeout(() => setPicksReady(true), SHEET_OPEN_GUARD_MS)
    return () => window.clearTimeout(timer)
  }, [open, pickGuard])

  useEffect(() => {
    if (!open || !searching) return
    function focus() {
      document.querySelector<HTMLInputElement>("[data-product-search]")?.focus()
    }
    const frame = window.requestAnimationFrame(() => window.requestAnimationFrame(focus))
    const later = window.setTimeout(focus, 120)
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(later)
    }
  }, [open, searching])

  function apply(product: Product) {
    if (closingRef.current) return
    const now = typeof performance !== "undefined" ? performance.now() : Date.now()
    if (shouldIgnoreSheetPick(openedAt.current, now, pickGuard)) return
    closingRef.current = true
    onPick(product)
    onOpenChange(false)
  }

  function useTyped() {
    if (!typed || closingRef.current) return
    const now = typeof performance !== "undefined" ? performance.now() : Date.now()
    if (shouldIgnoreSheetPick(openedAt.current, now, pickGuard)) return
    if (exact) {
      apply(exact)
      return
    }
    closingRef.current = true
    onCustom(typed, canPersist)
    onOpenChange(false)
  }

  function onSearchKey(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return
    event.preventDefault()
    useTyped()
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete}>
      <SheetContent
        data-product-sheet=""
        className="min-h-[20rem] max-h-[min(36rem,calc(100dvh-var(--keyboard-inset,0px)-env(safe-area-inset-top,0px)-0.5rem))]"
      >
        <SheetHeader>
          <div className="flex items-center justify-between gap-2">
            <SheetTitle>{title}</SheetTitle>
            <SheetClose
              nativeButton
              type="button"
              data-product-sheet-close=""
              aria-label="Cerrar"
              className="flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              onPointerDown={(event) => event.stopPropagation()}
            >
              <XIcon className="size-5" />
            </SheetClose>
          </div>
          {searching ? (
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onSearchKey}
              placeholder="Buscar o escribir concepto"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              inputMode="search"
              className="h-12 text-base"
              aria-label="Buscar o escribir concepto"
              data-product-search
            />
          ) : (
            <button
              type="button"
              data-product-search-toggle
              className="flex h-12 w-full items-center gap-2 rounded-lg border border-input px-3 text-left text-base text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              onClick={() => setSearching(true)}
            >
              <SearchIcon className="size-4 shrink-0" />
              Buscar o escribir concepto
            </button>
          )}
        </SheetHeader>
        <SheetBody
          className={cn("-mx-4 min-h-0", !picksReady && "pointer-events-none")}
          data-product-sheet-list={picksReady ? "ready" : "guard"}
          onPointerDownCapture={(event) => {
            if ((event.target as HTMLElement).closest("button, a, input")) event.stopPropagation()
          }}
        >
          {loading ? (
            <div className="px-4">
              <CatalogSkeleton tall rows={4} />
            </div>
          ) : matches.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              {typed ? "No hay coincidencias. Enter para usar este concepto." : "Aún no hay productos."}
            </p>
          ) : (
            <ul>
              {matches.map((product) => {
                const selected = product.name.trim().toLowerCase() === selectedName.trim().toLowerCase()
                return (
                  <li key={product.id} className="border-b border-foreground/10 last:border-b-0">
                    <button
                      type="button"
                      data-product-choice={product.name}
                      className={cn(
                        "flex min-h-14 w-full touch-manipulation items-center gap-3 px-4 py-2.5 text-left",
                        selected && "bg-accent"
                      )}
                      onPointerUp={(event) => {
                        if (event.pointerType !== "touch" && event.pointerType !== "pen") return
                        event.preventDefault()
                        apply(product)
                      }}
                      onClick={(event) => {
                        event.preventDefault()
                        if (event.nativeEvent instanceof PointerEvent && event.nativeEvent.pointerType === "touch") {
                          return
                        }
                        apply(product)
                      }}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-medium leading-snug break-words">{product.name}</span>
                        {product.description?.trim() ? (
                          <span className="mt-0.5 block text-sm leading-snug text-muted-foreground break-words">
                            {product.description}
                          </span>
                        ) : null}
                      </span>
                      <span className="shrink-0 text-base font-semibold tabular-nums whitespace-nowrap">
                        {formatMxn(product.unit_price)}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </SheetBody>
        {customLabel ? (
          <SheetFooter>
            <Button type="button" className="w-full min-h-11" pending={saving} onClick={useTyped}>
              {customLabel}
            </Button>
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
