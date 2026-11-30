"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { Building2Icon, LogOutIcon, UserIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { createClient } from "@/lib/supabase/client"

export async function signOutAndRedirect(router: ReturnType<typeof useRouter>) {
  const supabase = createClient()
  await supabase.auth.signOut()
  router.replace("/login")
  router.refresh()
}

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter()
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={className}
      onClick={() => void signOutAndRedirect(router)}
    >
      <LogOutIcon />
      Salir
    </Button>
  )
}

export function UserMenu({ email, name }: { email: string; name?: string | null }) {
  const router = useRouter()
  const label = name?.trim() || email

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="min-h-11 max-w-[14rem] gap-2 truncate text-sm font-normal hover:bg-slate-100"
          />
        }
      >
        <span className="flex size-7 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
          {label.slice(0, 1).toUpperCase()}
        </span>
        <span className="hidden truncate sm:inline">{label}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuLabel className="truncate">{email}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/app/profile" />}>
          <UserIcon />
          Mi perfil
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/app/companies" />}>
          <Building2Icon />
          Negocios
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => void signOutAndRedirect(router)}>
          <LogOutIcon />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
