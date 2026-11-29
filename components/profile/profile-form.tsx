"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2Icon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/client"

export function ProfileForm({
  userId,
  email,
  initialName,
}: {
  userId: string
  email: string
  initialName: string
}) {
  const router = useRouter()
  const supabase = createClient()
  const [name, setName] = useState(initialName)
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)

  async function saveName() {
    setBusy(true)
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: name.trim() || null })
      .eq("id", userId)
    setBusy(false)
    if (error) {
      toast.error(error.message)
      return
    }
    toast.success("Nombre guardado")
    router.refresh()
  }

  async function savePassword() {
    if (password.length < 6) {
      toast.error("La contraseña debe tener al menos 6 caracteres")
      return
    }
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (error) {
      toast.error(error.message)
      return
    }
    setPassword("")
    toast.success("Contraseña actualizada")
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-foreground/10">
        <div>
          <h2 className="font-medium">Datos</h2>
          <p className="text-sm text-muted-foreground">Cómo te vemos dentro de Cotiwi.</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="full_name">Nombre</Label>
          <Input
            id="full_name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ana Pérez"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Correo</Label>
          <Input id="email" value={email} readOnly className="bg-slate-50" />
          <p className="text-xs text-muted-foreground">El correo es el de tu cuenta. No se cambia aquí.</p>
        </div>
        <Button type="button" disabled={busy} onClick={() => void saveName()}>
          {busy ? <Loader2Icon className="animate-spin" /> : null}
          Guardar nombre
        </Button>
      </section>

      <section className="space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-foreground/10">
        <div>
          <h2 className="font-medium">Contraseña</h2>
          <p className="text-sm text-muted-foreground">Mínimo 6 caracteres. Se actualiza al instante.</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Nueva contraseña</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={6}
          />
        </div>
        <Button type="button" variant="outline" disabled={busy} onClick={() => void savePassword()}>
          {busy ? <Loader2Icon className="animate-spin" /> : null}
          Cambiar contraseña
        </Button>
      </section>
    </div>
  )
}
