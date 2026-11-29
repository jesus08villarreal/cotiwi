"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Building2Icon, CheckIcon } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { setActiveCompany } from "@/lib/companies"
import { parseQuoteTemplate, templateMeta } from "@/lib/quotes/templates"
import type { BrandSettings, Company } from "@/lib/quotes/types"
import { cn } from "cn"

export function CompanyCard({
  userId,
  company,
  brand,
  active,
  logoUrl,
}: {
  userId: string
  company: Company
  brand: BrandSettings | null
  active: boolean
  logoUrl: string | null
}) {
  const router = useRouter()
  const supabase = createClient()
  const color = brand?.primary_color || "#0F766E"
  const template = parseQuoteTemplate(brand?.quote_template)
  const name = company.name.trim() || brand?.business_name.trim() || "Sin nombre"

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-3xl bg-white p-5 shadow-sm ring-1 ring-foreground/10 transition-all hover:-translate-y-0.5 hover:shadow-md",
        active && "ring-2 ring-teal-700/40"
      )}
    >
      <div className="h-1.5 rounded-full" style={{ backgroundColor: color }} />
      <div className="mt-4 flex items-start gap-3">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt="" className="size-12 rounded-xl object-contain ring-1 ring-foreground/10" />
        ) : (
          <span
            className="flex size-12 items-center justify-center rounded-xl text-white"
            style={{ backgroundColor: color }}
          >
            <Building2Icon className="size-5" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate font-medium tracking-tight">{name}</h2>
            {active ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-900">
                <CheckIcon className="size-3" />
                Activo
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {templateMeta(template).name} · IVA {Number(brand?.default_tax_rate ?? 16)} %
          </p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Link href={`/app/companies/${company.id}`} className={cn(buttonVariants({ size: "sm" }))}>
          Editar
        </Link>
        {active ? null : (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              void setActiveCompany(supabase, userId, company.id)
                .then(() => {
                  toast.success(`Ahora cotizas con ${name}`)
                  router.refresh()
                })
                .catch((error: unknown) => {
                  toast.error(error instanceof Error ? error.message : "No se pudo cambiar")
                })
            }}
          >
            Usar este negocio
          </Button>
        )}
      </div>
    </article>
  )
}
