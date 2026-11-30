"use client"

import * as React from "react"
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { overlayBackdropClassName } from "@/components/ui/overlay"
import {
  isSheetReopenLocked,
  lockSheetReopen,
  shouldCancelLockedSheetOpen,
  shouldIgnoreSheetDismiss,
} from "@/lib/quotes/motion"

function Sheet({
  swipeDirection = "down",
  onOpenChange,
  ...props
}: DrawerPrimitive.Root.Props) {
  const openedAt = React.useRef(0)
  return (
    <DrawerPrimitive.Root
      data-slot="sheet"
      swipeDirection={swipeDirection}
      onOpenChange={(open, details) => {
        if (open) {
          if (isSheetReopenLocked() && shouldCancelLockedSheetOpen(details.reason)) {
            details.cancel()
            return
          }
          openedAt.current = typeof performance !== "undefined" ? performance.now() : Date.now()
          onOpenChange?.(open, details)
          return
        }
        const now = typeof performance !== "undefined" ? performance.now() : Date.now()
        if (shouldIgnoreSheetDismiss(openedAt.current, now, details.reason)) {
          details.cancel()
          return
        }
        lockSheetReopen()
        onOpenChange?.(open, details)
      }}
      {...props}
    />
  )
}

function SheetTrigger({ ...props }: DrawerPrimitive.Trigger.Props) {
  return <DrawerPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetPortal({ ...props }: DrawerPrimitive.Portal.Props) {
  return <DrawerPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetClose({ ...props }: DrawerPrimitive.Close.Props) {
  return <DrawerPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetOverlay({
  className,
  ...props
}: DrawerPrimitive.Backdrop.Props) {
  return (
    <DrawerPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(overlayBackdropClassName, className)}
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  initialFocus = false,
  finalFocus = false,
  ...props
}: DrawerPrimitive.Popup.Props) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <DrawerPrimitive.Viewport
        data-slot="sheet-viewport"
        className="pointer-events-none fixed inset-0 z-[200] flex items-end justify-center pb-[var(--keyboard-inset,0px)]"
      >
        <DrawerPrimitive.Popup
          data-slot="sheet-content"
          initialFocus={initialFocus}
          finalFocus={finalFocus}
          className={cn(
            "pointer-events-auto relative flex w-full max-w-[calc(100vw)] flex-col overflow-hidden rounded-t-2xl bg-popover text-sm text-popover-foreground shadow-lg ring-1 ring-foreground/10 outline-none",
            "max-h-[min(32rem,calc(100dvh-var(--keyboard-inset,0px)-env(safe-area-inset-top,0px)-0.5rem))]",
            "translate-x-[var(--drawer-swipe-movement-x,0px)] translate-y-[var(--drawer-swipe-movement-y,0px)]",
            "duration-300 data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-bottom-4 data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-bottom-8",
            className
          )}
          {...props}
        >
          <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-muted" />
          <DrawerPrimitive.Content className="flex min-h-0 flex-1 flex-col overflow-hidden p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {children}
          </DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex shrink-0 flex-col gap-1.5 pb-3", className)}
      {...props}
    />
  )
}

function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-body"
      className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        "flex shrink-0 flex-col-reverse gap-2 border-t pt-4 [&_button]:min-h-11",
        className
      )}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: DrawerPrimitive.Title.Props) {
  return (
    <DrawerPrimitive.Title
      data-slot="sheet-title"
      className={cn("font-heading text-base leading-none font-medium", className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: DrawerPrimitive.Description.Props) {
  return (
    <DrawerPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function SheetAction({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <DrawerPrimitive.Close
      data-slot="sheet-action"
      className={className}
      render={<Button />}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetAction,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
}
