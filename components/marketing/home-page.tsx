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

const YEAR = 2026

export function HomePage() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-2 px-4">
          <Link href="/" className="mr-auto flex min-h-11 items-center gap-2 text-foreground">
            <AppLogo className="size-8" />
            <span className="hidden text-sm font-semibold sm:inline">{APP_NAME}</span>
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-11 min-w-11 items-center justify-center px-2.5 text-sm font-medium text-foreground"
          >
            Ingresar
          </Link>
          <Link href="/signup" className={cn(buttonVariants(), "h-11 shrink-0 px-2.5 text-[13px] sm:px-3 sm:text-sm")}>
            <span className="sm:hidden">{LANDING_CTA_SHORT}</span>
            <span className="hidden sm:inline">{LANDING_CTA}</span>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-5xl gap-10 px-4 pb-12 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22.5rem)] lg:items-start lg:gap-12 lg:pb-20 lg:pt-14">
          <div>
            <p className="text-sm font-medium text-primary">Refaccionarias, talleres y oficios</p>
            <h1 className="mt-2 text-[1.85rem] font-semibold leading-[1.18] tracking-tight sm:text-4xl lg:text-[2.75rem]">
              La lista a mano
              <br />
              se vuelve PDF con tu logo.
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              El precio sale de tus productos. IVA 16 %.
              <br />
              La mandas por WhatsApp y queda por cliente.
            </p>
            <ul className="mt-5 space-y-2 text-sm font-medium">
              {[
                "Foto de la lista → PDF con tu logo e IVA",
                "Precio de tus productos, no de un chat",
                "Guardada por cliente. Se manda por WhatsApp.",
              ].map((item) => (
                <li
                  key={item}
                  className="flex min-h-11 items-center gap-2 rounded-xl bg-card px-3 ring-1 ring-border"
                >
                  <span className="size-2 shrink-0 rounded-full bg-primary" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center">
              <Link
                href="/signup"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "min-h-12 justify-center whitespace-normal text-center"
                )}
              >
                {LANDING_CTA}
              </Link>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "min-h-12 justify-center"
                )}
              >
                Ingresar
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              En 2 minutos tienes el PDF. Correo y contraseña. Sin tarjeta.
            </p>
          </div>
          <QuoteLandingDemo />
        </section>

        <section className="border-y border-border bg-card">
          <div className="mx-auto flex w-full max-w-5xl flex-wrap gap-2 px-4 py-6">
            {OFICIOS.map((item) => (
              <span
                key={item}
                className="inline-flex min-h-11 items-center rounded-full bg-background px-4 text-sm ring-1 ring-border"
              >
                {item}
              </span>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-4 py-12 sm:py-16">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Del papel al WhatsApp</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              {
                n: "1",
                t: "Foto de la lista",
                d: "La del mostrador, a mano. O la escribes. Se cruza con tus productos; tú confirmas.",
              },
              {
                n: "2",
                t: "Tus precios e IVA 16 %",
                d: "Si ya está en catálogo, sale con tu precio. Lo nuevo se guarda en productos si aceptas.",
              },
              {
                n: "3",
                t: "PDF y WhatsApp",
                d: "Con tu logo. Queda en el historial de ese cliente, no en un chat que se pierde.",
              },
            ].map((step) => (
              <li key={step.n} className="rounded-2xl bg-card p-5 ring-1 ring-border">
                <p className="text-sm font-semibold text-primary">{step.n}</p>
                <h3 className="mt-2 text-base font-semibold">{step.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-t border-border bg-card">
          <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:py-16">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Pegar la lista en ChatGPT no te hace la cotización.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Ahí te queda un texto. Aquí no somos un chat: sale el PDF, con tus números.
            </p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                {
                  t: "PDF con tu logo e IVA",
                  d: "La lista a mano termina en una hoja con tu marca y el 16 % ya sumado.",
                },
                {
                  t: "Precio de TUS productos",
                  d: "No inventa importes. Si el aceite ya lo tienes, sale el precio que tú pusiste.",
                },
                {
                  t: "Guardada por cliente",
                  d: "La vuelves a abrir mañana. No se pierde en un hilo de ChatGPT.",
                },
                {
                  t: "WhatsApp",
                  d: "Se la mandas como ya le hablas. El archivo queda en Cotiwi.",
                },
              ].map((item) => (
                <li key={item.t} className="rounded-2xl bg-background p-5 ring-1 ring-border">
                  <h3 className="text-base font-semibold">{item.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.d}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="border-t border-border bg-background px-4 py-12 text-center sm:py-16">
          <h2 className="mx-auto max-w-lg text-2xl font-semibold tracking-tight sm:text-3xl">
            La siguiente lista,
            <br />
            en PDF con tu logo.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
            Precios de tu catálogo. IVA 16 %. WhatsApp. Historial por cliente.
          </p>
          <div className="mt-7 flex flex-col items-stretch justify-center gap-2 sm:flex-row sm:items-center">
            <Link
              href="/signup"
              className={cn(
                buttonVariants({ size: "lg" }),
                "min-h-12 justify-center whitespace-normal text-center"
              )}
            >
              {LANDING_CTA}
            </Link>
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "min-h-12 justify-center"
              )}
            >
              Ingresar
            </Link>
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
