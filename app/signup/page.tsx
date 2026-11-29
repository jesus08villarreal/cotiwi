import { Suspense } from "react"
import { AuthForm } from "@/components/auth/auth-form"
import { AuthShell } from "@/components/auth/auth-shell"

export const metadata = {
  title: "Crear cuenta",
}

export default function SignupPage() {
  return (
    <AuthShell title="Crear cuenta" subtitle="En minutos tendrás cotizaciones con tu marca.">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando…</p>}>
        <AuthForm mode="signup" />
      </Suspense>
    </AuthShell>
  )
}
