"use client"

import type { ButtonHTMLAttributes, ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { cn } from "cn"

export const CATALOG_PICK_LIMIT = 40

export function CatalogTrigger({
  label,
  empty,
  open,
  onOpen,
  className,
  ...props
}: {
  label: string
  empty: string
  open?: boolean
  onOpen: () => void
  className?: string
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={onOpen}
      className={cn(
        "flex h-14 w-full min-w-0 items-center rounded-lg border border-input bg-transparent px-3 text-left text-lg outline-none",
        "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
        !label.trim() && "text-muted-foreground",
        className
      )}
      {...props}
    >
      <span className="truncate">{label.trim() || empty}</span>
    </button>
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
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="max-h-[min(85dvh,calc(100dvh-var(--keyboard-inset,0px)-env(safe-area-inset-top,0px)))]"
        initialFocus={false}
      >
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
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
        </SheetHeader>
        <SheetBody className="flex flex-col gap-0.5">
          {hasItems ? children : <p className="px-1 py-8 text-center text-sm text-muted-foreground">{empty}</p>}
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
