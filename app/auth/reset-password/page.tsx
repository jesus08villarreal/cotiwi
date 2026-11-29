import { ResetPasswordForm } from "@/components/auth/reset-password-form"
import { AuthShell } from "@/components/auth/auth-shell"

export const metadata = {
  title: "Nueva contraseña",
}

export default function ResetPasswordPage() {
  return (
    <AuthShell title="Nueva contraseña" subtitle="Elige una contraseña de al menos 6 caracteres.">
      <ResetPasswordForm />
    </AuthShell>
  )
}
