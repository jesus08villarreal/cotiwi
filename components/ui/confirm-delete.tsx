"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { cn } from "cn"

export function ConfirmDelete({
  label,
  title,
  description,
  pending = false,
  onConfirm,
  className,
}: {
  label: string
  title: string
  description: string
  pending?: boolean
  onConfirm: () => void | Promise<void>
  className?: string
}) {
  const [open, setOpen] = useState(false)

  return (
    <section className={cn("max-w-2xl space-y-3 border-t border-destructive/20 pt-8", className)}>
      <p className="text-sm text-muted-foreground">{description}</p>
      <Button
        type="button"
        variant="destructive"
        className="min-h-11"
        pending={pending}
        onClick={() => setOpen(true)}
      >
        {label}
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription>{description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              pending={pending}
              onClick={() => void onConfirm()}
            >
              Sí, borrar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
