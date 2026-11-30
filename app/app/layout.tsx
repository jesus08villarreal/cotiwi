import { Suspense, type ReactNode } from "react"
import { AppShell } from "@/components/layout/app-shell"
import { PagePending } from "@/components/ui/spinner"

export const instant = false

export default function AuthenticatedLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PagePending label="Cargando…" />}>
      <AppShell>{children}</AppShell>
    </Suspense>
  )
}
