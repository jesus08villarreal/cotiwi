"use client"

import { useMemo, useState } from "react"
import { CheckIcon, Loader2Icon } from "lucide-react"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ColorPicker } from "@/components/brand/color-picker"
import { LogoUploader } from "@/components/brand/logo-uploader"
import { QuotePreview } from "@/components/pdf/quote-preview"
import { TemplatePicker } from "@/components/onboarding/template-picker"
import { createClient } from "@/lib/supabase/client"
import { DEFAULT_PRIMARY_COLOR, isHexColor } from "@/lib/brand"
import { APP_LOGO_SRC, APP_NAME } from "@/lib/product"
import { DEMO_CLIENT } from "@/lib/onboarding"
import { markOnboardingDone } from "@/lib/getting-started"
import { createCompany, saveCompanyBrand } from "@/lib/companies"
import { createDemoQuote } from "@/lib/quotes/create-demo"
import { buildDemoPreview } from "@/lib/quotes/preview-quote"
import { parseQuoteTemplate } from "@/lib/quotes/templates"
import type { BrandSettings, QuoteTemplateId } from "@/lib/quotes/types"
import { cn } from "cn"
import Link from "next/link"

type Step = 1 | 2 | 3

const STEPS: { n: Step; label: string; title: string; hint: string }[] = [
  {
    n: 1,
    label: "Marca",
    title: "Así se ve tu negocio",
    hint: "Nombre, logo y color. La preview de la derecha cambia al instante.",
  },
  {
    n: 2,
    label: "Estilo",
    title: "Elige el look de tus cotizaciones",
    hint: "Tipografía, tabla y encabezado. Puedes cambiarlo después en Negocios.",
  },
  {
    n: 3,
    label: "PDF",
    title: "Ítems, IVA y BORRADOR",
    hint: "Aprende qué verá tu cliente antes de enviar.",
  },
]

type Props = {
  userId: string
  profileName: string | null
  initialBrand: BrandSettings
  initialLogoUrl: string | null
}

export function OnboardingWizard({ userId, profileName, initialBrand, initialLogoUrl }: Props) {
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

  async function finishStep1() {
    if (!businessName.trim()) {
      toast.error("Escribe el nombre de tu negocio")
      return
    }
    setBusy(true)
    try {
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
      const demo = await createDemoQuote(supabase, userId, DEMO_CLIENT, id)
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
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src={APP_LOGO_SRC} alt={APP_NAME} className="size-10 rounded-[12px] shadow-sm" />
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-800">
              Paso {step} de 3
            </p>
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{current.title}</h1>
          </div>
        </div>
      </div>

      <ol className="mb-8 flex items-center gap-2 text-sm">
        {STEPS.map((item, index) => (
          <li key={item.n} className="flex flex-1 items-center gap-2">
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full text-xs font-medium transition-colors",
                step === item.n
                  ? "bg-teal-700 text-white"
                  : step > item.n
                    ? "bg-teal-100 text-teal-900"
                    : "bg-slate-100 text-slate-500"
              )}
            >
              {step > item.n ? <CheckIcon className="size-3.5" /> : item.n}
            </span>
            <span className={cn("hidden sm:inline", step === item.n ? "font-medium" : "text-muted-foreground")}>
              {item.label}
            </span>
            {index < STEPS.length - 1 ? (
              <span className="mx-1 hidden h-px flex-1 bg-border sm:block" />
            ) : null}
          </li>
        ))}
      </ol>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <section className="animate-in fade-in slide-in-from-bottom-2 space-y-5 duration-300">
          <p className="text-sm text-muted-foreground">{current.hint}</p>

          {step === 1 ? (
            <div className="space-y-5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-foreground/10 sm:p-6">
              <div className="space-y-1.5">
                <Label htmlFor="business_name">Nombre del negocio</Label>
                <Input
                  id="business_name"
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
                  placeholder="Estudio Norte"
                  autoFocus
                />
              </div>
              <ColorPicker value={primaryColor} onChange={setPrimaryColor} />
              <LogoUploader
                userId={userId}
                companyId={companyId}
                logoPath={logoPath}
                logoUrl={logoUrl}
                onUploaded={(path, url) => {
                  setLogoPath(path)
                  setLogoUrl(url)
                }}
                onRemoved={() => {
                  setLogoPath(null)
                  setLogoUrl(null)
                }}
              />
              <p className="text-xs text-muted-foreground">
                Si omites el logo, usamos tus iniciales. El color pinta encabezados, tabla y totales.
              </p>
              <div className="flex justify-end">
                <Button type="button" className="w-full sm:w-auto" disabled={busy} onClick={() => void finishStep1()}>
                  {busy ? <Loader2Icon className="animate-spin" /> : null}
                  Continuar
                </Button>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-foreground/10 sm:p-6">
              <TemplatePicker value={template} color={color} onChange={setTemplate} />
              <p className="text-xs text-muted-foreground">
                Clásico es el más seguro. Minimal respira. Bold se ve caro en una sola pantalla. Editorial
                usa serifa, como una revista.
              </p>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                <Button type="button" variant="ghost" className="w-full sm:w-auto" disabled={busy} onClick={() => setStep(1)}>
                  Atrás
                </Button>
                <Button type="button" className="w-full sm:w-auto" disabled={busy} onClick={() => void finishStep2()}>
                  {busy ? <Loader2Icon className="animate-spin" /> : null}
                  Continuar
                </Button>
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-foreground/10 sm:p-6">
              <ul className="space-y-3 text-sm">
                <li>
                  <span className="font-medium">Ítems.</span>{" "}
                  <span className="text-muted-foreground">
                    Cada fila es un concepto con cantidad y precio. Cotiwi arma subtotal y total.
                  </span>
                </li>
                <li>
                  <span className="font-medium">IVA 16 %.</span>{" "}
                  <span className="text-muted-foreground">
                    México por defecto. Se desglosa solo; no lo calculas a mano.
                  </span>
                </li>
                <li>
                  <span className="font-medium">BORRADOR.</span>{" "}
                  <span className="text-muted-foreground">
                    La marca de agua cubre el PDF mientras está en draft. Al marcarla como final,
                    desaparece.
                  </span>
                </li>
              </ul>
              <div className="flex rounded-xl bg-slate-50 p-1 ring-1 ring-foreground/10">
                <button
                  type="button"
                  className={cn(
                    "flex-1 rounded-lg px-3 py-2 text-sm transition-colors",
                    !asFinal ? "bg-white font-medium shadow-sm" : "text-muted-foreground"
                  )}
                  onClick={() => setAsFinal(false)}
                >
                  Ver BORRADOR
                </button>
                <button
                  type="button"
                  className={cn(
                    "flex-1 rounded-lg px-3 py-2 text-sm transition-colors",
                    asFinal ? "bg-white font-medium shadow-sm" : "text-muted-foreground"
                  )}
                  onClick={() => setAsFinal(true)}
                >
                  Ver final
                </button>
              </div>

              {demoId ? (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Link
                    href={`/app/quotes/${demoId}`}
                    className={cn(buttonVariants(), "justify-center")}
                  >
                    Abrir cotización demo
                  </Link>
                  <Link
                    href="/app/quotes/new"
                    className={cn(buttonVariants({ variant: "outline" }), "justify-center")}
                  >
                    Crear una nueva
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                  <Button type="button" variant="ghost" className="w-full sm:w-auto" disabled={busy} onClick={() => setStep(2)}>
                    Atrás
                  </Button>
                  <Button type="button" className="w-full sm:w-auto" disabled={busy} onClick={() => void completeOnboarding()}>
                    {busy ? <Loader2Icon className="animate-spin" /> : null}
                    Crear mi demo
                  </Button>
                </div>
              )}
            </div>
          ) : null}
        </section>

        <aside className="lg:sticky lg:top-20">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Preview en vivo
          </p>
          <div className="origin-top overflow-x-auto sm:overflow-visible">
            <QuotePreview
              quote={preview.quote}
              items={preview.items}
              businessName={savedName}
              primaryColor={color}
              logoUrl={logoUrl}
              template={template}
            />
          </div>
        </aside>
      </div>
    </div>
  )
}
