import { Suspense, type ReactNode } from "react"
import { AppShell } from "@/components/layout/app-shell"

export const instant = false

export default function AuthenticatedLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
          Cargando…
        </div>
      }
    >
      <AppShell>{children}</AppShell>
    </Suspense>
  )
}
