import { Suspense } from "react"
import { AuthCallback } from "@/components/auth/auth-callback"
import { AuthShell } from "@/components/auth/auth-shell"

export const metadata = {
  title: "Entrando",
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <AuthShell title="Un momento" subtitle="Entrando a Cotiwi…">
          <p className="text-sm text-muted-foreground">Validando tu correo…</p>
        </AuthShell>
      }
    >
      <AuthCallback />
    </Suspense>
  )
}
