"use client"

import { KeyboardInset } from "@/components/ui/keyboard-inset"
import { Toaster } from "@/components/ui/sonner"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      <KeyboardInset />
      {children}
      <Toaster position="top-center" offset={12} mobileOffset={12} richColors closeButton />
    </>
  )
}
