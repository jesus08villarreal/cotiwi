"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Building2Icon,
  FileTextIcon,
  LogOutIcon,
  MenuIcon,
  PackageIcon,
  UserIcon,
  UsersIcon,
  XIcon,
} from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { LogoutButton, signOutAndRedirect, UserMenu } from "@/components/layout/user-menu"
import { CompanySwitcher, type SwitcherCompany } from "@/components/layout/company-switcher"
import { NewQuoteButton } from "@/components/quotes/new-quote-button"
import { APP_LOGO_SRC, APP_NAME } from "@/lib/product"

const links = [
  { href: "/app", label: "Cotizaciones", icon: FileTextIcon },
  { href: "/app/clients", label: "Clientes", icon: UsersIcon },
  { href: "/app/products", label: "Productos", icon: PackageIcon },
  { href: "/app/companies", label: "Negocios", icon: Building2Icon },
  { href: "/app/profile", label: "Mi perfil", icon: UserIcon },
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
  companies: SwitcherCompany[]
  activeCompanyId: string | null
}) {
  const pathname = usePathname()
  const router = useRouter()
  const onboarding = pathname.startsWith("/app/onboarding")
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  if (onboarding) {
    return (
      <header className="sticky top-0 z-40 shrink-0 border-b bg-white">
        <div className="flex h-12 items-center justify-between gap-2 px-3">
          <Link href="/app/onboarding" className="flex items-center gap-2">
            <img src={APP_LOGO_SRC} alt={APP_NAME} className="size-8 rounded-[10px] shadow-sm" />
            <span className="text-sm font-medium">{APP_NAME}</span>
          </Link>
          <LogoutButton className="min-h-11" />
        </div>
      </header>
    )
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-2 px-3 sm:gap-3 sm:px-4">
        <div className="min-w-0 flex-1">
          <CompanySwitcher userId={userId} companies={companies} activeId={activeCompanyId} />
        </div>
        <nav className="hidden items-center gap-1 md:flex">
          {links
            .filter((link) => link.href !== "/app/profile")
            .map((link) => {
              const active =
                link.href === "/app"
                  ? pathname === "/app" || pathname.startsWith("/app/quotes")
                  : pathname.startsWith(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-label={link.label}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 xl:px-3",
                    active
                      ? "bg-primary/10 font-medium text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <link.icon className="size-4" />
                  <span className="hidden xl:inline">{link.label}</span>
                </Link>
              )
            })}
        </nav>
        <NewQuoteButton
          label="Nueva"
          className="min-h-11 min-w-11 shrink-0 px-2.5 sm:px-3"
        />
        <div className="hidden items-center gap-1 md:flex">
          <LogoutButton className="min-h-11" />
          <UserMenu email={email} name={name} />
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11 shrink-0 md:hidden"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          {open ? <XIcon /> : <MenuIcon />}
        </Button>
      </div>

      {open ? (
        <div className="fixed inset-0 top-14 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/40"
            aria-label="Cerrar menú"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-x-0 top-0 flex max-h-[calc(100dvh-3.5rem)] min-h-[min(28rem,calc(100dvh-3.5rem))] flex-col overflow-y-auto bg-white shadow-lg">
            <div className="border-b px-4 py-3">
              <p className="truncate text-sm font-medium">{name?.trim() || email}</p>
              <p className="truncate text-xs text-muted-foreground">{email}</p>
            </div>
            <nav className="flex flex-1 flex-col p-2">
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
                      "flex min-h-12 items-center gap-3 rounded-xl px-3 text-base transition-colors",
                      active
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-foreground hover:bg-muted"
                    )}
                  >
                    <link.icon className="size-5" />
                    {link.label}
                  </Link>
                )
              })}
              <button
                type="button"
                className="mt-2 flex min-h-12 items-center gap-3 rounded-xl px-3 text-left text-base text-destructive hover:bg-destructive/10"
                onClick={() => void signOutAndRedirect(router)}
              >
                <LogOutIcon className="size-5" />
                Salir
              </button>
            </nav>
            <div className="mt-auto flex items-center gap-2 border-t px-4 py-3">
              <img src={APP_LOGO_SRC} alt="" className="size-8 rounded-[10px] shadow-sm" />
              <span className="text-sm font-medium">{APP_NAME}</span>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  )
}
