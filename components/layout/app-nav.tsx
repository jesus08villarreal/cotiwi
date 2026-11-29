"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { FileTextIcon, SettingsIcon } from "lucide-react"
import { cn } from "cn"
import { UserMenu } from "@/components/layout/user-menu"
import { APP_LOGO_SRC, APP_NAME } from "@/lib/product"

const links = [
  { href: "/app", label: "Cotizaciones", icon: FileTextIcon },
  { href: "/app/settings", label: "Marca", icon: SettingsIcon },
]

export function AppNav({ email }: { email: string }) {
  const pathname = usePathname()
  const onboarding = pathname.startsWith("/app/onboarding")

  return (
    <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-6">
          <Link href={onboarding ? "/app/onboarding" : "/app"} className="flex items-center">
            <img src={APP_LOGO_SRC} alt={APP_NAME} className="h-9 w-auto" />
          </Link>
          <nav className={cn("items-center gap-1", onboarding ? "hidden" : "hidden sm:flex")}>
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
      <nav className={cn("flex gap-1 border-t px-3 py-1 sm:hidden", onboarding && "hidden")}>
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
