import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { APP_NAME, LANDING_CTA, LANDING_CTA_SHORT } from "@/lib/product"
import { AppLogo } from "@/components/brand/app-logo"
import { QuoteLandingDemo } from "@/components/marketing/quote-landing-demo"
import { cn } from "cn"

const OFICIOS = [
  "Refaccionaria",
  "Taller mecánico",
  "Plomería",
  "Eléctrico",
  "Hojalatería",
  "Aire acondicionado",
]

const VENTAJAS = [
  {
    t: "Del recado al PDF",
    d: "Dejas el cuaderno o el recado. Sale una cotización con el logo de tu negocio.",
  },
  {
    t: "Catálogo",
    d: "Los precios ya los tienes. Buscas la pieza y cae con el importe que tú pusiste.",
  },
  {
    t: "IVA 16 %",
    d: "El 16 % va desglosado. El taller ve subtotal, IVA y total en MXN.",
  },
  {
    t: "WhatsApp",
    d: "Se la mandas como siempre. Queda guardada por cliente, no se pierde en el chat.",
  },
]

const PASOS = [
  {
    n: "1",
    t: "Cliente y piezas",
    d: "El taller, lo que pide y la mano de obra. Como ya cotizas, en el celular.",
  },
  {
    n: "2",
    t: "Catálogo e IVA",
    d: "Si ya está en productos, sale con tu precio. El 16 % se suma solo.",
  },
  {
    n: "3",
    t: "PDF y WhatsApp",
    d: "Con tu logo. La mandas y queda en el historial de ese cliente.",
  },
]

const YEAR = 2026

function CtaLink({ className }: { className?: string }) {
  return (
    <Link
      href="/signup"
      className={cn(
        buttonVariants({ size: "lg" }),
        "min-h-12 justify-center whitespace-normal text-center",
        className
      )}
    >
      {LANDING_CTA}
    </Link>
  )
}

function IngresarLink({ className }: { className?: string }) {
  return (
    <Link
      href="/login"
      className={cn(
        buttonVariants({ variant: "outline", size: "lg" }),
        "min-h-12 justify-center",
        className
      )}
    >
      Ingresar
    </Link>
  )
}

export function HomePage() {
  return (
    <div className="flex min-h-svh flex-col bg-white text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-white">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-2 px-4">
          <Link href="/" className="mr-auto flex min-h-11 min-w-0 items-center gap-2 text-foreground">
            <AppLogo className="size-8 shrink-0" />
            <span className="hidden text-sm font-semibold tracking-tight sm:inline">{APP_NAME}</span>
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center px-2.5 text-sm font-medium text-primary"
          >
            Ingresar
          </Link>
          <Link
            href="/signup"
            className={cn(
              buttonVariants(),
              "h-auto min-h-11 max-w-[11.5rem] shrink-0 whitespace-normal px-2.5 text-center text-[13px] leading-tight sm:max-w-none sm:px-3 sm:text-sm"
            )}
          >
            <span className="sm:hidden">{LANDING_CTA_SHORT}</span>
            <span className="hidden sm:inline">{LANDING_CTA}</span>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid w-full min-w-0 max-w-5xl gap-10 px-4 pb-12 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22.5rem)] lg:items-start lg:gap-12 lg:pb-20 lg:pt-14">
          <div>
            <p className="text-sm font-medium text-primary">Refaccionarias, talleres y oficios</p>
            <h1 className="mt-2 text-[1.85rem] font-semibold leading-[1.18] tracking-tight sm:text-4xl lg:text-[2.75rem]">
              La cotización del mostrador
              <br />
              se vuelve PDF con tu logo.
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              Precios de tu catálogo. IVA 16 %.
              <br />
              La mandas por WhatsApp y queda por cliente.
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center">
              <CtaLink />
              <IngresarLink />
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              En 2 minutos tienes el PDF. Correo y contraseña. Sin tarjeta.
            </p>
          </div>
          <QuoteLandingDemo />
        </section>

        <section className="border-y border-border bg-white">
          <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:py-16">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Lo que sí te resuelve</h2>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {VENTAJAS.map((item) => (
                <li key={item.t} className="rounded-2xl bg-white p-5 ring-1 ring-border">
                  <h3 className="flex min-h-11 items-center gap-2 text-base font-semibold">
                    <span className="size-2 shrink-0 rounded-full bg-primary" />
                    {item.t}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.d}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-4 py-12 sm:py-16">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Del papel al WhatsApp</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            {PASOS.map((step) => (
              <li key={step.n} className="rounded-2xl bg-white p-5 ring-1 ring-border">
                <p className="text-sm font-semibold text-primary">{step.n}</p>
                <h3 className="mt-2 text-base font-semibold">{step.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-y border-border bg-white">
          <div className="mx-auto flex w-full max-w-5xl flex-wrap gap-2 px-4 py-6">
            {OFICIOS.map((item) => (
              <span
                key={item}
                className="inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm ring-1 ring-border"
              >
                {item}
              </span>
            ))}
          </div>
        </section>

        <section className="bg-white px-4 py-12 text-center sm:py-16">
          <h2 className="mx-auto max-w-lg text-2xl font-semibold tracking-tight sm:text-3xl">
            La siguiente cotización,
            <br />
            en PDF con tu logo.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
            Recado a mano. Catálogo. IVA. WhatsApp. Historial por cliente.
          </p>
          <div className="mt-7 flex flex-col items-stretch justify-center gap-2 sm:flex-row sm:items-center">
            <CtaLink />
            <IngresarLink />
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-white">
        <div aria-hidden className="h-0.5 bg-primary" />
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <p className="flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground">
              <AppLogo className="size-7" alt="" />
              {APP_NAME}
            </p>
            <p className="text-sm text-muted-foreground">
              © {YEAR} {APP_NAME}. Todos los derechos reservados.
            </p>
          </div>
          <nav aria-label="Pie de página" className="flex flex-wrap items-center gap-x-5">
            <Link
              href="/terminos"
              className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Términos y condiciones
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Ingresar
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
