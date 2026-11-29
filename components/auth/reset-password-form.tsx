"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/client"
import { postAuthPath } from "@/lib/onboarding"
import { cn } from "cn"

export function ResetPasswordForm() {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState<boolean | null>(null)

  useEffect(() => {
    let cancelled = false
    void supabase.auth.getUser().then(({ data: { user } }) => {
      if (!cancelled) setReady(Boolean(user))
    })
    return () => {
      cancelled = true
    }
  }, [supabase])

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      toast.success("Contraseña actualizada")
      const {
        data: { user },
      } = await supabase.auth.getUser()
      const { data: brand } = user
        ? await supabase
            .from("brand_settings")
            .select("business_name, onboarding_completed_at")
            .eq("user_id", user.id)
            .maybeSingle()
        : { data: null }
      router.replace(postAuthPath(brand))
      router.refresh()
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error"
      toast.error(
        message.toLowerCase().includes("password")
          ? "La contraseña debe tener al menos 6 caracteres"
          : message
      )
    } finally {
      setLoading(false)
    }
  }

  if (ready === null) {
    return <p className="text-sm text-muted-foreground">Validando el enlace…</p>
  }

  if (!ready) {
    return (
      <div className="space-y-4">
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
          El enlace expiró o ya se usó. Solicita uno nuevo.
        </p>
        <p className="text-center text-sm">
          <Link
            href="/forgot-password"
            className={cn(buttonVariants({ variant: "link" }), "h-auto px-0")}
          >
            Recuperar contraseña
          </Link>
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="password">Nueva contraseña</Label>
        <Input
          id="password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        Guardar contraseña
      </Button>
    </form>
  )
}
