import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { AuthShell } from "@/components/auth/auth-shell"
import { cn } from "cn"

export const metadata = {
  title: "Revisa tu correo",
}

export default async function CheckEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>
}) {
  const { email } = await searchParams
  const shown = email?.trim()

  return (
    <AuthShell title="Revisa tu correo" subtitle="Confirma tu cuenta para entrar a Cotiwi.">
      <div className="space-y-4">
        <p className="rounded-lg bg-teal-50 px-3 py-2 text-sm text-teal-900">
          {shown ? (
            <>
              Enviamos un enlace a <span className="font-medium">{shown}</span>. Ábrelo en este
              dispositivo para activar tu cuenta.
            </>
          ) : (
            <>Enviamos un enlace de confirmación. Ábrelo para activar tu cuenta.</>
          )}
        </p>
        <p className="text-sm text-muted-foreground">
          El correo puede tardar un minuto. Revisa spam. El enlace abre Cotiwi en producción, no
          localhost.
        </p>
        <p className="text-center text-sm">
          <Link href="/login" className={cn(buttonVariants({ variant: "link" }), "h-auto px-0")}>
            Ya confirmé, entrar
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
