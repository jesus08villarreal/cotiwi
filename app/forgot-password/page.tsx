import { ForgotPasswordForm } from "@/components/auth/forgot-password-form"
import { AuthShell } from "@/components/auth/auth-shell"

export const metadata = {
  title: "Recuperar contraseña",
}

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Recuperar contraseña"
      subtitle="Te enviamos un enlace para crear una contraseña nueva."
    >
      <ForgotPasswordForm />
    </AuthShell>
  )
}
