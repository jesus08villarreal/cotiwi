import type { ReactNode } from "react"
import Link from "next/link"
import { APP_LOGO_SRC, APP_NAME } from "@/lib/product"

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children: ReactNode
}) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-4 py-12">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <img src={APP_LOGO_SRC} alt={APP_NAME} className="size-14 rounded-[16px] shadow-sm" />
      </Link>
      <div className="w-full max-w-md rounded-2xl bg-card p-6 shadow-sm ring-1 ring-foreground/10">
        <h1 className="mb-1 font-heading text-xl font-semibold">{title}</h1>
        {subtitle ? <p className="mb-6 text-sm text-muted-foreground">{subtitle}</p> : null}
        {children}
      </div>
      <p className="mt-6 text-center text-xs text-muted-foreground">
        <Link href="/terminos" className="hover:text-foreground hover:underline">
          Términos y condiciones
        </Link>
      </p>
    </main>
  )
}
