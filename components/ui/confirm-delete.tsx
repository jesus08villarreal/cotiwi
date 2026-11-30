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
    <section className={cn("max-w-2xl pt-8", className)}>
      <Button
        type="button"
        variant="ghost"
        className="min-h-11 px-0 text-destructive hover:bg-transparent hover:text-destructive"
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
