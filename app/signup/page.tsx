import { Suspense } from "react"
import Link from "next/link"
import { AuthForm } from "@/components/auth/auth-form"

export const metadata = {
  title: "Crear cuenta",
}

export default function SignupPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-4 py-12">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <img src="/logo-cotiza.svg" alt="Cotiza" className="h-14 w-auto" />
      </Link>
      <div className="w-full max-w-md rounded-2xl bg-card p-6 shadow-sm ring-1 ring-foreground/10">
        <h1 className="mb-1 font-heading text-xl font-semibold">Crear cuenta</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          En minutos tendrás cotizaciones con tu marca.
        </p>
        <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando…</p>}>
          <AuthForm mode="signup" />
        </Suspense>
      </div>
    </main>
  )
}
