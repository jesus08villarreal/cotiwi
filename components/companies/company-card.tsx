"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { CheckIcon } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { LogoSquare } from "@/components/brand/logo-square"
import { createClient } from "@/lib/supabase/client"
import { setActiveCompany } from "@/lib/companies"
import { companyDisplayName } from "@/lib/brand"
import { refreshApp } from "@/lib/refresh-app"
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
  const [switching, setSwitching] = useState(false)
  const color = brand?.primary_color || "#0F766E"
  const template = parseQuoteTemplate(brand?.quote_template)
  const name = companyDisplayName(company.name, brand?.business_name)

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-3xl bg-white p-5 shadow-sm ring-1 ring-foreground/10 transition-all hover:-translate-y-0.5 hover:shadow-md",
        active && "ring-2 ring-primary/40"
      )}
    >
      <div className="h-1.5 rounded-full" style={{ backgroundColor: color }} />
      <div className="mt-4 flex items-start gap-3">
        <LogoSquare src={logoUrl} name={name} color={color} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate font-medium tracking-tight">{name}</h2>
            {active ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                <CheckIcon className="size-3" />
                Activo
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{templateMeta(template).name}</p>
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
            pending={switching}
            onClick={() => {
              setSwitching(true)
              void setActiveCompany(supabase, userId, company.id)
                .then(() => {
                  toast.success(`Ahora cotizas con ${name}`)
                  router.push("/app")
                  void refreshApp(() => router.refresh())
                })
                .catch((error: unknown) => {
                  setSwitching(false)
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
