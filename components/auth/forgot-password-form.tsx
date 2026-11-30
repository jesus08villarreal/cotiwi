"use client"

import { useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/client"
import { authCallbackUrl } from "@/lib/app-url"
import { cn } from "cn"

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const supabase = createClient()

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: authCallbackUrl("/auth/reset-password"),
      })
      if (error) throw error
      setSent(true)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo enviar el correo")
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="space-y-4">
        <p className="rounded-lg bg-primary/10 px-3 py-2 text-sm text-foreground">
          Si existe una cuenta con <span className="font-medium">{email}</span>, te enviamos un
          enlace para crear una contraseña nueva. Revisa también spam.
        </p>
        <p className="text-center text-sm text-muted-foreground">
          <Link href="/login" className={cn(buttonVariants({ variant: "link" }), "h-auto px-0")}>
            Volver a entrar
          </Link>
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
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
      <Button type="submit" className="w-full" pending={loading}>
        Enviar enlace
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        <Link href="/login" className={cn(buttonVariants({ variant: "link" }), "h-auto px-0")}>
          Volver a entrar
        </Link>
      </p>
    </form>
  )
}
