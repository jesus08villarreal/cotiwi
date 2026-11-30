import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { APP_NAME } from "@/lib/product"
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
          <Link href="/signup" className={cn(buttonVariants(), "h-11 shrink-0")}>
            Crear
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-5xl gap-10 px-4 pb-12 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22.5rem)] lg:items-start lg:gap-12 lg:pb-20 lg:pt-14">
          <div>
            <p className="text-sm font-medium text-primary">Refaccionarias, talleres y oficios</p>
            <h1 className="mt-2 text-[1.85rem] font-semibold leading-[1.18] tracking-tight sm:text-4xl lg:text-[2.75rem]">
              Tus clientes te van
              <br />
              a ver más profesional.
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              Un PDF serio, con tu nombre.
              <br />
              Lo armas en el celular y se lo mandas por WhatsApp.
            </p>
            <ul className="mt-5 space-y-2 text-sm font-medium">
              {[
                "PDF que se ve de negocio, no un recado",
                "Cliente, piezas y precio. En minutos.",
                "Se lo mandas por WhatsApp",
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
                className={cn(buttonVariants({ size: "lg" }), "min-h-12 justify-center")}
              >
                Crear cuenta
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
              Gratis para empezar. Correo y contraseña. Sin tarjeta.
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
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Del mostrador al WhatsApp</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              {
                n: "1",
                t: "Anota lo que cobras",
                d: "Cliente, piezas, mano de obra y precio. Como en el mostrador, pero queda por escrito.",
              },
              {
                n: "2",
                t: "Sale un PDF serio",
                d: "Tu nombre, la lista y el total con IVA. Se ve de negocio, no de recado.",
              },
              {
                n: "3",
                t: "Mándala por WhatsApp",
                d: "Desde el mismo celular, como ya le hablas al cliente.",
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

        <section className="border-t border-border bg-background px-4 py-12 text-center sm:py-16">
          <h2 className="mx-auto max-w-lg text-2xl font-semibold tracking-tight sm:text-3xl">
            La siguiente que mandes,
            <br />
            que se vea profesional.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
            PDF serio, en el celular, por WhatsApp. Para el mostrador y la calle.
          </p>
          <div className="mt-7 flex flex-col items-stretch justify-center gap-2 sm:flex-row sm:items-center">
            <Link
              href="/signup"
              className={cn(buttonVariants({ size: "lg" }), "min-h-12 justify-center")}
            >
              Crear cuenta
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
