import type { ReactNode } from "react"
import Link from "next/link"
import { APP_NAME } from "@/lib/product"
import { AppLogo } from "@/components/brand/app-logo"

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
    <main className="flex min-h-svh flex-col items-center justify-center bg-white px-4 py-12">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <AppLogo className="size-14" />
      </Link>
      <div className="w-full min-w-0 max-w-md rounded-2xl bg-white p-5 shadow-sm ring-1 ring-foreground/10 sm:p-6">
        <h1 className="mb-1 font-heading text-xl font-semibold text-pretty">{title}</h1>
        {subtitle ? <p className="mb-6 text-sm leading-relaxed text-muted-foreground">{subtitle}</p> : null}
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
