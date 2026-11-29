"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { postAuthPath } from "@/lib/onboarding"
import { AuthShell } from "@/components/auth/auth-shell"

export function AuthCallback() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = useMemo(() => createClient(), [])
  const [message, setMessage] = useState("Entrando a Cotiwi…")

  useEffect(() => {
    let cancelled = false

    async function finish() {
      const next = searchParams.get("next") || "/app"
      const code = searchParams.get("code")
      const safeNext = next.startsWith("/") ? next : "/app"

      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session && code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (error) {
          if (!cancelled) router.replace("/login?error=auth")
          return
        }
      }

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        if (!cancelled) router.replace("/login?error=expired")
        return
      }

      if (safeNext === "/auth/reset-password") {
        if (!cancelled) router.replace("/auth/reset-password")
        return
      }

      const { data: brand } = await supabase
        .from("brand_settings")
        .select("business_name, onboarding_completed_at")
        .eq("user_id", user.id)
        .maybeSingle()

      if (!cancelled) {
        router.replace(postAuthPath(brand, safeNext))
        router.refresh()
      }
    }

    void finish().catch(() => {
      if (!cancelled) {
        setMessage("No se pudo completar el enlace.")
        router.replace("/login?error=auth")
      }
    })

    return () => {
      cancelled = true
    }
  }, [router, searchParams, supabase])

  return (
    <AuthShell title="Un momento" subtitle={message}>
      <p className="text-sm text-muted-foreground">Validando tu correo…</p>
    </AuthShell>
  )
}
