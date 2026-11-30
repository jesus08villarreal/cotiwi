import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "cn"

export function NoActiveCompany({ noun }: { noun: string }) {
  return (
    <div className="overflow-hidden rounded-3xl bg-white ring-1 ring-foreground/10">
      <div className="h-1.5 bg-primary" />
      <div className="px-6 py-16 text-center">
        <h2 className="text-lg font-medium tracking-tight">Elige un negocio</h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          Los {noun} quedan en el negocio activo. Crea o elige uno para continuar.
        </p>
        <Link href="/app/companies" className={cn(buttonVariants(), "mt-5 min-h-11")}>
          Ir a negocios
        </Link>
      </div>
    </div>
  )
}
