"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Building2Icon, FileTextIcon } from "lucide-react"
import { cn } from "cn"
import { LogoutButton, UserMenu } from "@/components/layout/user-menu"
import { CompanySwitcher } from "@/components/layout/company-switcher"
import { APP_LOGO_SRC, APP_NAME } from "@/lib/product"
import type { Company } from "@/lib/quotes/types"

const links = [
  { href: "/app", label: "Cotizaciones", icon: FileTextIcon },
  { href: "/app/companies", label: "Negocios", icon: Building2Icon },
]

export function AppNav({
  email,
  name,
  userId,
  companies,
  activeCompanyId,
}: {
  email: string
  name?: string | null
  userId: string
  companies: Company[]
  activeCompanyId: string | null
}) {
  const pathname = usePathname()
  const onboarding = pathname.startsWith("/app/onboarding")

  return (
    <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4">
        <div className="flex min-w-0 items-center gap-4">
          <Link href={onboarding ? "/app/onboarding" : "/app"} className="flex shrink-0 items-center">
            <img src={APP_LOGO_SRC} alt={APP_NAME} className="h-8 w-8 rounded-[10px] shadow-sm" />
          </Link>
          {onboarding ? null : (
            <CompanySwitcher userId={userId} companies={companies} activeId={activeCompanyId} />
          )}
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
                    "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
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
        <div className="flex items-center gap-1">
          <LogoutButton className="hidden sm:inline-flex" />
          <UserMenu email={email} name={name} />
        </div>
      </div>
      <nav className={cn("flex gap-1 border-t px-3 py-1 sm:hidden", onboarding && "hidden")}>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex-1 rounded-md py-1.5 text-center text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
