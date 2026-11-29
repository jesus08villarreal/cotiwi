"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { CheckIcon, Loader2Icon, SparklesIcon } from "lucide-react"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ColorPicker } from "@/components/brand/color-picker"
import { LogoUploader } from "@/components/brand/logo-uploader"
import { QuotePreview } from "@/components/pdf/quote-preview"
import { QuotePdfDownload } from "@/components/pdf/quote-pdf-download"
import { createClient } from "@/lib/supabase/client"
import { DEFAULT_PRIMARY_COLOR, isHexColor } from "@/lib/brand"
import { APP_LOGO_SRC, APP_NAME } from "@/lib/product"
import {
  DEMO_CLIENT,
  needsOnboarding,
} from "@/lib/onboarding"
import { markOnboardingDone } from "@/lib/getting-started"
import { createDemoQuote } from "@/lib/quotes/create-demo"
import type { BrandSettings, Quote, QuoteItem } from "@/lib/quotes/types"
import { cn } from "cn"
import Link from "next/link"

type Step = 1 | 2 | 3

const STEPS: { n: Step; label: string }[] = [
  { n: 1, label: "Tu marca" },
  { n: 2, label: "Cliente" },
  { n: 3, label: "Tu PDF" },
]

type Props = {
  userId: string
  profileName: string | null
  initialBrand: BrandSettings
  initialLogoUrl: string | null
  initialStep?: Step
}

export function OnboardingWizard({
  userId,
  profileName,
  initialBrand,
  initialLogoUrl,
  initialStep = 1,
}: Props) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const defaultName = initialBrand.business_name.trim() || profileName?.trim() || "Mi negocio"
  const [step, setStep] = useState<Step>(initialStep)
  const [busy, setBusy] = useState(false)
  const [businessName, setBusinessName] = useState(defaultName)
  const [primaryColor, setPrimaryColor] = useState(
    isHexColor(initialBrand.primary_color) ? initialBrand.primary_color : DEFAULT_PRIMARY_COLOR
  )
  const [logoPath, setLogoPath] = useState(initialBrand.logo_path)
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl)
  const [useExample, setUseExample] = useState(true)
  const [clientName, setClientName] = useState(DEMO_CLIENT.name)
  const [clientEmail, setClientEmail] = useState(DEMO_CLIENT.email)
  const [clientCompany, setClientCompany] = useState(DEMO_CLIENT.company)
  const [quote, setQuote] = useState<Quote | null>(null)
  const [items, setItems] = useState<QuoteItem[]>([])

  const savedName = businessName.trim() || defaultName
  const color = isHexColor(primaryColor) ? primaryColor : DEFAULT_PRIMARY_COLOR

  async function saveBrand(name: string) {
    const { error } = await supabase
      .from("brand_settings")
      .update({
        business_name: name,
        primary_color: color,
        default_tax_rate: 16,
        currency: "MXN",
        logo_path: logoPath,
      })
      .eq("user_id", userId)
    if (error) throw new Error(error.message)
  }

  async function finishStep1(skip: boolean) {
    setBusy(true)
    try {
      const name = skip ? defaultName : savedName
      if (!skip && !businessName.trim()) {
        toast.error("Escribe el nombre de tu negocio o usa “Saltar”")
        setBusy(false)
        return
      }
      await saveBrand(name)
      setBusinessName(name)
      setStep(2)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar tu marca")
    } finally {
      setBusy(false)
    }
  }

  function applyExample(next: boolean) {
    setUseExample(next)
    if (next) {
      setClientName(DEMO_CLIENT.name)
      setClientEmail(DEMO_CLIENT.email)
      setClientCompany(DEMO_CLIENT.company)
    } else {
      setClientName("")
      setClientEmail("")
      setClientCompany("")
    }
  }

  async function finishStep2() {
    const name = clientName.trim()
    if (!name) {
      toast.error("Escribe el nombre del cliente o usa el ejemplo")
      return
    }
    setBusy(true)
    try {
      if (needsOnboarding(businessName)) {
        await saveBrand(savedName)
      }
      const demo = await createDemoQuote(supabase, userId, {
        name,
        email: clientEmail.trim(),
        company: clientCompany.trim(),
      })
      setQuote(demo.quote)
      setItems(demo.items)
      markOnboardingDone()
      setStep(3)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo crear el ejemplo")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 text-center">
        <img src={APP_LOGO_SRC} alt={APP_NAME} className="mx-auto mb-3 h-12 w-auto" />
        <h1 className="text-2xl font-semibold tracking-tight">Listo en tres pasos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          En unos 10 segundos tienes una cotización con IVA 16 % y un PDF para enviar.
        </p>
      </div>

      <ol className="mb-8 flex items-center justify-center gap-2 text-sm">
        {STEPS.map((item, index) => (
          <li key={item.n} className="flex items-center gap-2">
            {index > 0 ? <span className="hidden w-8 border-t sm:block" /> : null}
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full text-xs font-medium",
                step === item.n
                  ? "bg-teal-700 text-white"
                  : step > item.n
                    ? "bg-teal-100 text-teal-900"
                    : "bg-slate-100 text-slate-500"
              )}
            >
              {step > item.n ? <CheckIcon className="size-3.5" /> : item.n}
            </span>
            <span className={step === item.n ? "font-medium" : "text-muted-foreground"}>
              {item.label}
            </span>
          </li>
        ))}
      </ol>

      {step === 1 ? (
        <section className="space-y-5 rounded-2xl bg-white p-6 ring-1 ring-foreground/10">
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
            Si omites el logo, el PDF usa tus iniciales. Color e IVA 16 % ya vienen listos.
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" disabled={busy} onClick={() => void finishStep1(true)}>
              Saltar, usar valores de {APP_NAME}
            </Button>
            <Button type="button" disabled={busy} onClick={() => void finishStep1(false)}>
              {busy ? <Loader2Icon className="animate-spin" /> : null}
              Continuar
            </Button>
          </div>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="space-y-5 rounded-2xl bg-white p-6 ring-1 ring-foreground/10">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={useExample ? "default" : "outline"}
              onClick={() => applyExample(true)}
            >
              <SparklesIcon />
              Usar ejemplo
            </Button>
            <Button
              type="button"
              size="sm"
              variant={!useExample ? "default" : "outline"}
              onClick={() => applyExample(false)}
            >
              Mi primer cliente
            </Button>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="client_name">Nombre del cliente</Label>
            <Input
              id="client_name"
              value={clientName}
              onChange={(event) => setClientName(event.target.value)}
              placeholder="Ana Pérez"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="client_email">Correo</Label>
              <Input
                id="client_email"
                type="email"
                value={clientEmail}
                onChange={(event) => setClientEmail(event.target.value)}
                placeholder="cliente@empresa.mx"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="client_company">Empresa (opcional)</Label>
              <Input
                id="client_company"
                value={clientCompany}
                onChange={(event) => setClientCompany(event.target.value)}
                placeholder="Empresa"
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Preparamos una cotización demo con ítems, notas e IVA. Luego la editas o descargas el PDF.
          </p>
          <div className="flex justify-end">
            <Button type="button" disabled={busy} onClick={() => void finishStep2()}>
              {busy ? <Loader2Icon className="animate-spin" /> : null}
              Ver mi cotización
            </Button>
          </div>
        </section>
      ) : null}

      {step === 3 && quote ? (
        <section className="space-y-5">
          <div className="rounded-2xl bg-teal-50 px-4 py-3 text-sm text-teal-950">
            Listo. Esta es una cotización de ejemplo con tu marca. Edítala, descárgala o crea otra.
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link
              href={`/app/quotes/${quote.id}`}
              className={cn(buttonVariants(), "justify-center")}
            >
              Editar
            </Link>
            <QuotePdfDownload
              quote={quote}
              items={items}
              businessName={savedName}
              primaryColor={color}
              logoUrl={logoUrl}
            />
            <Link
              href="/app/quotes/new"
              className={cn(buttonVariants({ variant: "outline" }), "justify-center")}
            >
              Crear otra
            </Link>
          </div>
          <QuotePreview
            quote={quote}
            items={items}
            businessName={savedName}
            primaryColor={color}
            logoUrl={logoUrl}
          />
          <div className="text-center">
            <Button type="button" variant="link" onClick={() => router.push("/app")}>
              Ir al panel
            </Button>
          </div>
        </section>
      ) : null}
    </div>
  )
}
