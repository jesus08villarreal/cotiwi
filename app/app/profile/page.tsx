import { Suspense } from "react"
import { connection } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { ProfileForm } from "@/components/profile/profile-form"

export const instant = false

export const metadata = {
  title: "Mi perfil",
}

async function ProfileBody() {
  await connection()
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle()

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-800">Cuenta</p>
        <h1 className="text-2xl font-semibold tracking-tight">Mi perfil</h1>
        <p className="text-sm text-muted-foreground">Nombre, correo y contraseña. Los negocios van aparte.</p>
      </div>
      <ProfileForm
        userId={user.id}
        email={user.email ?? ""}
        initialName={profile?.full_name ?? ""}
      />
    </div>
  )
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando perfil…</p>}>
      <ProfileBody />
    </Suspense>
  )
}
