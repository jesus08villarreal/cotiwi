"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/client"
import { postAuthPath } from "@/lib/onboarding"
import { authCallbackUrl } from "@/lib/app-url"
import { acceptTerms } from "@/lib/terms"
import { TermsCheckbox } from "@/components/legal/terms-checkbox"
import { cn } from "cn"

type Mode = "login" | "signup"

function authErrorMessage(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes("invalid login") || lower.includes("invalid credentials")) {
    return "Correo o contraseña incorrectos"
  }
  if (lower.includes("already registered") || lower.includes("already been registered")) {
    return "Ese correo ya tiene una cuenta. Entra o recupera tu contraseña."
  }
  if (lower.includes("password")) {
    return "La contraseña debe tener al menos 6 caracteres"
  }
  if (lower.includes("email")) {
    return "Revisa el correo electrónico"
  }
  return message || "No se pudo completar la acción"
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = searchParams.get("next") || "/app/onboarding"
  const queryError = searchParams.get("error")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState<string | null>(
    queryError === "auth"
      ? "No se pudo completar el inicio de sesión. Intenta de nuevo."
      : queryError === "expired"
        ? "El enlace expiró. Solicita uno nuevo."
        : null
  )

  const supabase = createClient()

  async function goAfterAuth() {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    const { data: profile } = user
      ? await supabase
          .from("profiles")
          .select("onboarding_completed_at, active_company_id")
          .eq("id", user.id)
          .maybeSingle()
      : { data: null }
    router.replace(postAuthPath(profile, next))
    router.refresh()
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (mode === "signup" && !acceptedTerms) {
      toast.error("Acepta los términos para crear la cuenta")
      return
    }
    setLoading(true)
    setNotice(null)

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: authCallbackUrl("/app/onboarding"),
            data: { full_name: fullName, terms_accepted: "true" },
          },
        })
        if (error) throw error
        if (data.user && data.session) {
          await acceptTerms(supabase, data.user.id)
        }
        if (data.user && !data.session) {
          router.replace(`/signup/check-email?email=${encodeURIComponent(email)}`)
          return
        }
        await goAfterAuth()
        return
      }

      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      await goAfterAuth()
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error"
      toast.error(authErrorMessage(message))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <form onSubmit={onSubmit} className="space-y-4">
        {mode === "signup" ? (
          <div className="space-y-1.5">
            <Label htmlFor="fullName">Nombre</Label>
            <Input
              id="fullName"
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Ana Pérez"
            />
          </div>
        ) : null}
        <div className="space-y-1.5">
          <Label htmlFor="email">Correo</Label>
          <Input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="tu@negocio.mx"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            type="password"
            required
            minLength={6}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        {mode === "login" ? (
          <p className="text-right text-sm">
            <Link
              href="/forgot-password"
              className={cn(buttonVariants({ variant: "link" }), "h-auto px-0")}
            >
              Olvidé mi contraseña
            </Link>
          </p>
        ) : null}
        {mode === "signup" ? (
          <TermsCheckbox checked={acceptedTerms} onChange={setAcceptedTerms} />
        ) : null}
        {notice ? (
          <p className="rounded-lg bg-primary/10 px-3 py-2 text-sm text-foreground">{notice}</p>
        ) : null}
        <Button type="submit" className="w-full" pending={loading}>
          {mode === "login" ? "Entrar" : "Crear cuenta"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {mode === "login" ? (
          <>
            ¿No tienes cuenta?{" "}
            <Link href="/signup" className={cn(buttonVariants({ variant: "link" }), "h-auto px-0")}>
              Crear cuenta
            </Link>
          </>
        ) : (
          <>
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" className={cn(buttonVariants({ variant: "link" }), "h-auto px-0")}>
              Entrar
            </Link>
          </>
        )}
      </p>
    </div>
  )
}
