"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ColorPicker } from "@/components/brand/color-picker"
import { LogoUploader } from "@/components/brand/logo-uploader"
import { QuotePdfPreview } from "@/components/pdf/quote-pdf-preview"
import { TemplateStrip } from "@/components/onboarding/template-picker"
import { createClient } from "@/lib/supabase/client"
import { DEFAULT_PRIMARY_COLOR, isHexColor } from "@/lib/brand"
import { DEMO_BUSINESS, DEMO_CLIENT } from "@/lib/onboarding"
import { markOnboardingDone } from "@/lib/getting-started"
import { createCompany, saveCompanyBrand } from "@/lib/companies"
import { acceptTerms } from "@/lib/terms"
import { TermsCheckbox } from "@/components/legal/terms-checkbox"
import { createDemoQuote } from "@/lib/quotes/create-demo"
import { refreshApp } from "@/lib/refresh-app"
import { buildDemoPreview } from "@/lib/quotes/preview-quote"
import { parseQuoteTemplate } from "@/lib/quotes/templates"
import type { BrandSettings, QuoteTemplateId } from "@/lib/quotes/types"

type Props = {
  userId: string
  profileName: string | null
  initialBrand: BrandSettings
  initialLogoUrl: string | null
  termsAcceptedAt?: string | null
}

export function OnboardingWizard({
  userId,
  profileName,
  initialBrand,
  initialLogoUrl,
  termsAcceptedAt,
}: Props) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const defaultName = initialBrand.business_name.trim() || profileName?.trim() || ""
  const [busy, setBusy] = useState(false)
  const [businessName, setBusinessName] = useState(defaultName)
  const [primaryColor, setPrimaryColor] = useState(
    isHexColor(initialBrand.primary_color) ? initialBrand.primary_color : DEFAULT_PRIMARY_COLOR
  )
  const [logoPath, setLogoPath] = useState(initialBrand.logo_path)
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl)
  const [template, setTemplate] = useState<QuoteTemplateId>(
    parseQuoteTemplate(initialBrand.quote_template)
  )
  const [companyId, setCompanyId] = useState<string | null>(initialBrand.company_id || null)
  const [acceptedTerms, setAcceptedTerms] = useState(Boolean(termsAcceptedAt))

  const savedName = businessName.trim() || "Mi negocio"
  const color = isHexColor(primaryColor) ? primaryColor : DEFAULT_PRIMARY_COLOR
  const preview = useMemo(
    () =>
      buildDemoPreview({
        status: "final",
        clientName: DEMO_CLIENT.name,
        clientEmail: DEMO_CLIENT.email,
        clientCompany: DEMO_CLIENT.company,
      }),
    []
  )

  const previewNode = (
    <QuotePdfPreview
      quote={preview.quote}
      items={preview.items}
      businessName={savedName}
      primaryColor={color}
      logoUrl={logoUrl}
      template={template}
    />
  )

  async function persistCompany(): Promise<string> {
    if (companyId) {
      await saveCompanyBrand(supabase, userId, companyId, {
        name: savedName,
        primaryColor: color,
        logoPath,
        template,
        taxRate: 16,
      })
      return companyId
    }
    const created = await createCompany(supabase, userId, {
      name: savedName,
      primaryColor: color,
      logoPath,
      template,
      taxRate: 16,
    })
    setCompanyId(created.company.id)
    return created.company.id
  }

  async function completeOnboarding() {
    if (!businessName.trim()) {
      toast.error("Escribe el nombre de tu negocio")
      return
    }
    if (!acceptedTerms) {
      toast.error("Acepta los términos para crear el negocio")
      return
    }
    setBusy(true)
    try {
      await acceptTerms(supabase, userId)
      const id = await persistCompany()
      const demo = await createDemoQuote(supabase, userId, DEMO_CLIENT, id, "final")
      const { error } = await supabase
        .from("profiles")
        .update({
          onboarding_completed_at: new Date().toISOString(),
          active_company_id: id,
        })
        .eq("id", userId)
      if (error) throw new Error(error.message)
      markOnboardingDone()
      router.replace(`/app/quotes/${demo.quote.id}?pdf=1`)
      await refreshApp(() => router.refresh())
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo crear el ejemplo")
      setBusy(false)
    }
  }

  return (
    <div className="flex h-[calc(100dvh-3rem)] min-h-0 w-full max-w-[100vw] flex-col overflow-hidden lg:mx-auto lg:max-w-6xl">
      <div className="shrink-0 px-4 pt-3">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary">
          Un paso · 2 minutos
        </p>
        <h1 className="mt-3 text-xl font-semibold tracking-tight">Tu negocio y tu PDF</h1>
        <p className="text-sm text-muted-foreground">
          Nombre y un estilo. El logo puede ir después. Al terminar bajas el PDF.
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 py-4">
        <div className="lg:grid lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start lg:gap-8">
          <section className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="business_name">Nombre del negocio</Label>
              <Input
                id="business_name"
                value={businessName}
                onChange={(event) => setBusinessName(event.target.value)}
                placeholder={DEMO_BUSINESS.name}
                autoComplete="organization"
              />
            </div>
            {termsAcceptedAt ? null : (
              <TermsCheckbox checked={acceptedTerms} onChange={setAcceptedTerms} />
            )}
            <div className="space-y-1.5">
              <Label>Estilo de la cotización</Label>
              <TemplateStrip value={template} color={color} onChange={setTemplate} />
            </div>
            <details className="rounded-xl ring-1 ring-border">
              <summary className="flex min-h-11 cursor-pointer list-none items-center px-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
                Color y logo (opcional)
              </summary>
              <div className="space-y-4 px-3 pb-3">
                <ColorPicker value={primaryColor} onChange={setPrimaryColor} />
                <LogoUploader
                  userId={userId}
                  companyId={companyId}
                  logoPath={logoPath}
                  logoUrl={logoUrl}
                  businessName={savedName}
                  color={color}
                  ensureCompany={persistCompany}
                  onUploaded={(path, url) => {
                    setLogoPath(path)
                    setLogoUrl(url)
                  }}
                  onRemoved={() => {
                    setLogoPath(null)
                    setLogoUrl(null)
                  }}
                />
              </div>
            </details>
          </section>

          <aside className="mt-6 min-w-0 lg:sticky lg:top-4 lg:mt-0">
            {previewNode}
          </aside>
        </div>
      </div>

      <div className="shrink-0 border-t bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Button
          type="button"
          className="min-h-12 w-full"
          pending={busy}
          onClick={() => void completeOnboarding()}
        >
          Ver mi PDF
        </Button>
      </div>
    </div>
  )
}
