import { Suspense } from "react"
import { AuthForm } from "@/components/auth/auth-form"
import { AuthShell } from "@/components/auth/auth-shell"

export const metadata = {
  title: "Ingresar",
}

export default function LoginPage() {
  return (
    <AuthShell title="Ingresar" subtitle="Usa tu correo y contraseña para continuar.">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando…</p>}>
        <AuthForm mode="login" />
      </Suspense>
    </AuthShell>
  )
}
