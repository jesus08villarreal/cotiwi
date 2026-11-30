import { Suspense } from "react"
import { AuthForm } from "@/components/auth/auth-form"
import { AuthShell } from "@/components/auth/auth-shell"
import { LANDING_CTA } from "@/lib/product"

export const metadata = {
  title: LANDING_CTA,
}

export default function SignupPage() {
  return (
    <AuthShell title={LANDING_CTA} subtitle="Correo y contraseña. En 2 minutos tienes el PDF. Sin tarjeta.">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando…</p>}>
        <AuthForm mode="signup" />
      </Suspense>
    </AuthShell>
  )
}
