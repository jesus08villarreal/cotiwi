"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ColorPicker } from "@/components/brand/color-picker"
import { LogoUploader } from "@/components/brand/logo-uploader"
import { QuotePdfPreview } from "@/components/pdf/quote-pdf-preview"
import { TemplatePicker } from "@/components/onboarding/template-picker"
import { createClient } from "@/lib/supabase/client"
import { DEFAULT_PRIMARY_COLOR, isHexColor } from "@/lib/brand"
import { DEMO_CLIENT } from "@/lib/onboarding"
import { markOnboardingDone } from "@/lib/getting-started"
import { createCompany, saveCompanyBrand } from "@/lib/companies"
import { acceptTerms } from "@/lib/terms"
import { TermsCheckbox } from "@/components/legal/terms-checkbox"
import { createDemoQuote } from "@/lib/quotes/create-demo"
import { buildDemoPreview } from "@/lib/quotes/preview-quote"
import { parseQuoteTemplate } from "@/lib/quotes/templates"
import type { BrandSettings, QuoteTemplateId } from "@/lib/quotes/types"
import { cn } from "cn"
import Link from "next/link"

type Step = 1 | 2 | 3

const STEPS: { n: Step; label: string; title: string; hint: string }[] = [
  { n: 1, label: "Marca", title: "Tu negocio", hint: "Nombre, color y logo." },
  { n: 2, label: "Estilo", title: "El look", hint: "Elige un estilo. Lo cambias después." },
  { n: 3, label: "PDF", title: "Listo", hint: "Ítems, IVA 16 % y marca BORRADOR." },
]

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
  const supabase = useMemo(() => createClient(), [])
  const defaultName = initialBrand.business_name.trim() || profileName?.trim() || ""
  const [step, setStep] = useState<Step>(1)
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
  const [asFinal, setAsFinal] = useState(false)
  const [demoId, setDemoId] = useState<string | null>(null)
  const [companyId, setCompanyId] = useState<string | null>(initialBrand.company_id || null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(Boolean(termsAcceptedAt))

  const savedName = businessName.trim() || "Mi negocio"
  const color = isHexColor(primaryColor) ? primaryColor : DEFAULT_PRIMARY_COLOR
  const preview = useMemo(
    () =>
      buildDemoPreview({
        status: asFinal ? "final" : "draft",
        clientName: DEMO_CLIENT.name,
        clientEmail: DEMO_CLIENT.email,
        clientCompany: DEMO_CLIENT.company,
      }),
    [asFinal]
  )
  const current = STEPS[step - 1]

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
  const peekPreview = (
    <QuotePdfPreview
      quote={preview.quote}
      items={preview.items}
      businessName={savedName}
      primaryColor={color}
      logoUrl={logoUrl}
      template={template}
      compact
    />
  )

  async function persistCompany(): Promise<string> {
    if (!acceptedTerms) {
      throw new Error("Acepta los términos para crear el negocio")
    }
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

  async function finishStep1() {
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
      await persistCompany()
      setStep(2)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar tu marca")
    } finally {
      setBusy(false)
    }
  }

  async function finishStep2() {
    setBusy(true)
    try {
      await persistCompany()
      setStep(3)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar el estilo")
    } finally {
      setBusy(false)
    }
  }

  async function completeOnboarding() {
    setBusy(true)
    try {
      const id = await persistCompany()
      const demo = await createDemoQuote(
        supabase,
        userId,
        DEMO_CLIENT,
        id,
        asFinal ? "final" : "draft"
      )
      const { error } = await supabase
        .from("profiles")
        .update({
          onboarding_completed_at: new Date().toISOString(),
          active_company_id: id,
        })
        .eq("id", userId)
      if (error) throw new Error(error.message)
      markOnboardingDone()
      setDemoId(demo.quote.id)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo crear el ejemplo")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex h-[calc(100dvh-3rem)] min-h-0 w-full max-w-[100vw] flex-col overflow-hidden lg:mx-auto lg:max-w-6xl">
      <div className="shrink-0 px-4 pt-3">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary">
          Paso {step} de 3 · {current.label}
        </p>
        <div className="mt-2 flex gap-1.5">
          {STEPS.map((item) => (
            <span
              key={item.n}
              className={cn(
                "h-1.5 flex-1 rounded-full",
                step >= item.n ? "bg-primary" : "bg-slate-200"
              )}
            />
          ))}
        </div>
        <h1 className="mt-3 text-xl font-semibold tracking-tight">{current.title}</h1>
        <p className="text-sm text-muted-foreground">{current.hint}</p>
      </div>

      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 py-4">
        <div className="lg:grid lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start lg:gap-8">
          <section className="space-y-4">
            {step === 1 ? (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="business_name">Nombre</Label>
                  <Input
                    id="business_name"
                    value={businessName}
                    onChange={(event) => setBusinessName(event.target.value)}
                    placeholder="Estudio Norte"
                    autoComplete="organization"
                  />
                </div>
                <TermsCheckbox checked={acceptedTerms} onChange={setAcceptedTerms} />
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
            ) : null}

            {step === 2 ? <TemplatePicker value={template} color={color} onChange={setTemplate} /> : null}

            {step === 3 ? (
              <div className="space-y-4">
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>
                    <span className="font-medium text-foreground">Ítems.</span> Concepto, cantidad y precio.
                  </li>
                  <li>
                    <span className="font-medium text-foreground">IVA 16 %.</span> Se desglosa solo.
                  </li>
                  <li>
                    <span className="font-medium text-foreground">BORRADOR.</span> Marca de agua hasta que la
                    marques como final.
                  </li>
                </ul>
                <div className="flex rounded-xl bg-slate-50 p-1 ring-1 ring-foreground/10">
                  <button
                    type="button"
                    className={cn(
                      "min-h-11 flex-1 rounded-lg px-3 text-sm",
                      !asFinal ? "bg-white font-medium shadow-sm" : "text-muted-foreground"
                    )}
                    onClick={() => setAsFinal(false)}
                  >
                    Borrador
                  </button>
                  <button
                    type="button"
                    className={cn(
                      "min-h-11 flex-1 rounded-lg px-3 text-sm",
                      asFinal ? "bg-white font-medium shadow-sm" : "text-muted-foreground"
                    )}
                    onClick={() => setAsFinal(true)}
                  >
                    Final
                  </button>
                </div>
                <div className="lg:hidden">{previewNode}</div>
              </div>
            ) : (
              <button
                type="button"
                className="flex w-full overflow-hidden rounded-xl ring-1 ring-foreground/10 lg:hidden"
                onClick={() => setSheetOpen(true)}
              >
                <span className="sr-only">Ver preview de cotización</span>
                <div className="max-h-36 w-full overflow-hidden pointer-events-none">{peekPreview}</div>
              </button>
            )}
          </section>

          <aside className="hidden lg:sticky lg:top-4 lg:block">
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Preview
            </p>
            <div>{previewNode}</div>
          </aside>
        </div>
      </div>

      <div className="shrink-0 border-t bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {demoId ? (
          <div className="flex flex-col gap-2">
            <Link href={`/app/quotes/${demoId}`} className={cn(buttonVariants(), "min-h-12 justify-center")}>
              Abrir demo
            </Link>
            <Link
              href="/app/quotes/new"
              className={cn(buttonVariants({ variant: "outline" }), "min-h-12 justify-center")}
            >
              Crear una nueva
            </Link>
          </div>
        ) : (
          <div className="flex gap-2">
            {step > 1 ? (
              <Button
                type="button"
                variant="outline"
                className="min-h-12 flex-1"
                disabled={busy}
                onClick={() => setStep((currentStep) => (currentStep === 3 ? 2 : 1))}
              >
                Atrás
              </Button>
            ) : null}
            <Button
              type="button"
              className="min-h-12 flex-[2]"
              pending={busy}
              onClick={() => {
                if (step === 1) void finishStep1()
                else if (step === 2) void finishStep2()
                else void completeOnboarding()
              }}
            >
              {step === 3 ? "Crear mi demo" : "Continuar"}
            </Button>
          </div>
        )}
      </div>

      {sheetOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/40"
            aria-label="Cerrar preview"
            onClick={() => setSheetOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-x-hidden overflow-y-auto rounded-t-3xl bg-white px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200" />
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-medium">Preview</p>
              <Button type="button" variant="ghost" className="min-h-11" onClick={() => setSheetOpen(false)}>
                Cerrar
              </Button>
            </div>
            {previewNode}
          </div>
        </div>
      ) : null}
    </div>
  )
}
