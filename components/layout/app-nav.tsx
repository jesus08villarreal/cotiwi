"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { FileTextIcon, SettingsIcon } from "lucide-react"
import { cn } from "cn"
import { UserMenu } from "@/components/layout/user-menu"

const links = [
  { href: "/app", label: "Cotizaciones", icon: FileTextIcon },
  { href: "/app/settings", label: "Marca", icon: SettingsIcon },
]

export function AppNav({ email }: { email: string }) {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-6">
          <Link href="/app" className="flex items-center">
            <img src="/logo-cotiza.svg" alt="Cotiza" className="h-9 w-auto" />
          </Link>
          <nav className="hidden items-center gap-1 sm:flex">
            {links.map((link) => {
              const active =
                link.href === "/app"
                  ? pathname === "/app" || pathname.startsWith("/app/quotes")
                  : pathname.startsWith(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm",
                    active
                      ? "bg-teal-50 font-medium text-teal-900"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <link.icon className="size-4" />
                  {link.label}
                </Link>
              )
            })}
          </nav>
        </div>
        <UserMenu email={email} />
      </div>
      <nav className="flex gap-1 border-t px-3 py-1 sm:hidden">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex-1 rounded-md py-1.5 text-center text-sm text-muted-foreground"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
