"use client"

import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from "react"
import { CheckIcon, SearchIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { isSheetReopenLocked } from "@/lib/quotes/motion"
import { cn } from "cn"

export const CATALOG_PICK_LIMIT = 40

export function CatalogTrigger({
  label,
  empty,
  open,
  onOpen,
  loading,
  className,
  ...props
}: {
  label: string
  empty: string
  open?: boolean
  onOpen: () => void
  loading?: boolean
  className?: string
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">) {
  return (
    <button
      type="button"
      data-slot="catalog-trigger"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-busy={loading || undefined}
      onClick={() => {
        if (isSheetReopenLocked()) return
        onOpen()
      }}
      className={cn(
        "relative flex h-14 w-full min-w-0 touch-manipulation items-center rounded-lg border border-input bg-transparent pl-3 pr-10 text-left text-lg outline-none",
        "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
        !label.trim() && "text-muted-foreground",
        className
      )}
      {...props}
    >
      <span className="min-w-0 flex-1 truncate">{label.trim() || empty}</span>
      {loading ? (
        <Spinner className="pointer-events-none absolute right-3 size-4 text-muted-foreground" />
      ) : null}
    </button>
  )
}

export function CatalogSkeleton({
  rows = 4,
  tall = false,
}: {
  rows?: number
  tall?: boolean
}) {
  return (
    <div className="quote-step-in" aria-busy aria-label="Cargando catálogo">
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className={cn("flex items-center gap-3 px-1", tall ? "min-h-14 py-2.5" : "min-h-12 py-2")}
        >
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className={tall ? "h-4 w-2/3" : "h-3.5 w-1/2"} />
            <Skeleton className="h-3 w-1/3" />
          </div>
          {tall ? <Skeleton className="h-4 w-14 shrink-0" /> : null}
        </div>
      ))}
    </div>
  )
}

export function CatalogSheet({
  open,
  onOpenChange,
  title,
  searchPlaceholder,
  query,
  onQueryChange,
  children,
  hasItems,
  empty,
  customLabel,
  onCustom,
  customPending,
  loading,
  onOpenChangeComplete,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  searchPlaceholder: string
  query: string
  onQueryChange: (value: string) => void
  children: ReactNode
  hasItems: boolean
  empty: string
  customLabel?: string | null
  onCustom?: () => void
  customPending?: boolean
  loading?: boolean
  onOpenChangeComplete?: (open: boolean) => void
}) {
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    if (!open) {
      setSearching(false)
      return
    }
    if (!searching) return
    function focus() {
      document.querySelector<HTMLInputElement>("[data-catalog-search]")?.focus()
    }
    const frame = window.requestAnimationFrame(() => window.requestAnimationFrame(focus))
    const later = window.setTimeout(focus, 120)
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(later)
    }
  }, [open, searching])

  return (
    <Sheet open={open} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete}>
      <SheetContent
        className="max-h-[min(85dvh,calc(100dvh-var(--keyboard-inset,0px)-env(safe-area-inset-top,0px)))]"
      >
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          {searching ? (
            <Input
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={searchPlaceholder}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
              inputMode="search"
              className="h-12 text-base"
              aria-label={searchPlaceholder}
              data-catalog-search
            />
          ) : (
            <button
              type="button"
              className="flex h-12 w-full items-center gap-2 rounded-lg border border-input px-3 text-left text-base text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              onClick={() => setSearching(true)}
            >
              <SearchIcon className="size-4 shrink-0" />
              {searchPlaceholder}
            </button>
          )}
        </SheetHeader>
        <SheetBody
          className="flex flex-col gap-0.5"
          onPointerDownCapture={(event) => {
            if ((event.target as HTMLElement).closest("button, a, input")) event.stopPropagation()
          }}
        >
          {loading ? (
            <CatalogSkeleton />
          ) : hasItems ? (
            children
          ) : (
            <p className="px-1 py-8 text-center text-sm text-muted-foreground">{empty}</p>
          )}
        </SheetBody>
        {customLabel ? (
          <SheetFooter>
            <Button type="button" className="w-full min-h-11" pending={customPending} onClick={onCustom}>
              {customLabel}
            </Button>
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}

export function ChoiceSheet({
  open,
  onOpenChange,
  title,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children: ReactNode
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="max-h-[min(32rem,calc(100dvh-var(--keyboard-inset,0px)-env(safe-area-inset-top,0px)))]"
      >
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <SheetBody className="flex flex-col gap-0.5">{children}</SheetBody>
      </SheetContent>
    </Sheet>
  )
}

export function ChoiceRow({
  selected,
  onClick,
  children,
  destructive,
}: {
  selected?: boolean
  onClick: () => void
  children: ReactNode
  destructive?: boolean
}) {
  return (
    <button
      type="button"
      className={cn(
        "flex min-h-12 w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-base transition-colors duration-200 hover:bg-accent",
        selected && "bg-accent",
        destructive && "text-destructive hover:bg-destructive/10"
      )}
      onClick={onClick}
    >
      <span className="min-w-0 flex-1">{children}</span>
      {selected ? <CheckIcon className="size-4 shrink-0" /> : null}
    </button>
  )
}
