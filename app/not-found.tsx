import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "cn"

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="text-2xl font-semibold">No encontramos esa página</h1>
      <p className="text-sm text-muted-foreground">Revisa el enlace o vuelve al inicio.</p>
      <Link href="/" className={cn(buttonVariants())}>
        Ir al inicio
      </Link>
    </main>
  )
}
