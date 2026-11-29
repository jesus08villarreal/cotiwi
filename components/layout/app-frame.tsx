"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"

export function AppFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  if (pathname.startsWith("/app/onboarding")) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
    )
  }
  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-3 py-4 sm:px-4 sm:py-6">{children}</div>
  )
}
