import Link from "next/link"
import { CheckIcon, FileTextIcon, PaletteIcon, ShieldCheckIcon, SparklesIcon } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { APP_LOGO_SRC, APP_NAME } from "@/lib/product"
import { cn } from "cn"

const TRUST = ["Hecho para México", "IVA 16 % desglosado", "PDF listo para enviar", "Sin Word ni Excel"]

export function HomePage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-2 px-4">
          <Link href="/" className="flex size-11 shrink-0 items-center justify-center">
            <img src={APP_LOGO_SRC} alt={APP_NAME} className="size-8 rounded-[10px] shadow-sm" />
          </Link>
          <nav className="flex items-center gap-1">
            <Link href="/login" className={cn(buttonVariants({ variant: "ghost" }), "min-h-11")}>
              Entrar
            </Link>
            <Link href="/signup" className={cn(buttonVariants(), "min-h-11")}>
              Crear cuenta
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-16 pt-8 sm:pt-14">
        <section className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div>
            <p className="mb-3 text-sm font-medium text-primary">
              Cotizaciones para freelancers y estudios en México
            </p>
            <h1 className="font-heading text-[2rem] font-semibold leading-[1.15] tracking-tight text-foreground sm:text-5xl">
              Una cotización que se ve cara, en minutos.
            </h1>
            <p className="mt-4 max-w-md text-base text-muted-foreground sm:text-lg">
              Logo, color de tu negocio, tabla clara, IVA 16 % y un PDF limpio. Tú cotizas; {APP_NAME}{" "}
              pone el formato.
            </p>
            <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:gap-3">
              <Link href="/signup" className={cn(buttonVariants({ size: "lg" }), "min-h-12 justify-center")}>
                Crear cuenta
              </Link>
              <Link
                href="/login"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "min-h-12 justify-center")}
              >
                Entrar
              </Link>
            </div>
            <ul className="mt-8 grid gap-2 text-sm text-foreground/80 sm:grid-cols-2">
              {TRUST.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckIcon className="size-4 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <QuoteDemo />
        </section>

        <section className="mt-16 grid gap-3 sm:mt-20 sm:grid-cols-3 sm:gap-4">
          {[
            {
              icon: FileTextIcon,
              title: "Tabla y totales",
              body: "Ítems con teclado, descuento e IVA. El total en MXN se calcula solo.",
            },
            {
              icon: PaletteIcon,
              title: "La marca es tuya",
              body: "Logo, color y nombre de cada negocio en la vista previa y en el PDF.",
            },
            {
              icon: SparklesIcon,
              title: "Desglose con IA",
              body: "Describe el trabajo y obtén ítems. Los precios los pones tú.",
            },
          ].map((feature) => (
            <div key={feature.title} className="rounded-2xl bg-white p-5 ring-1 ring-foreground/10">
              <feature.icon className="mb-3 size-5 text-primary" />
              <h2 className="font-medium">{feature.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{feature.body}</p>
            </div>
          ))}
        </section>

        <section className="mt-16 rounded-3xl bg-white p-6 ring-1 ring-foreground/10 sm:p-8">
          <div className="flex items-start gap-3">
            <ShieldCheckIcon className="mt-0.5 size-5 shrink-0 text-primary" />
            <div>
              <h2 className="font-medium">Hecho para cotizar en México</h2>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                MXN, IVA desglosado, vigencia y notas claras. La cotización es tuya: no es un CFDI
                ni una factura. {APP_NAME} solo te da el documento para enviárselo al cliente.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-16 rounded-3xl bg-primary px-5 py-10 text-center text-primary-foreground sm:px-10">
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Empieza con tu marca, no con una plantilla genérica.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-primary-foreground/80">
            Crea la cuenta, elige el estilo y descarga un PDF en el mismo día.
          </p>
          <Link
            href="/signup"
            className={cn(
              buttonVariants({ variant: "secondary", size: "lg" }),
              "mt-6 min-h-12 justify-center"
            )}
          >
            Crear cuenta
          </Link>
        </section>
      </main>

      <footer className="border-t py-6">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-3 px-4 text-xs text-muted-foreground sm:flex-row">
          <p>
            {APP_NAME} · cotizaciones en MXN para México
          </p>
          <Link href="/terminos" className="min-h-11 inline-flex items-center hover:text-foreground hover:underline">
            Términos y condiciones
          </Link>
        </div>
      </footer>
    </div>
  )
}

function QuoteDemo() {
  return (
    <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-foreground/10 sm:p-5">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        <div className="h-1.5" style={{ backgroundColor: "#0F766E" }} />
        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Estudio Norte</p>
              <p className="font-medium" style={{ color: "#0F766E" }}>
                Q-0001
              </p>
            </div>
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
              BORRADOR
            </span>
          </div>
          <div className="rounded-lg bg-white p-3 text-sm ring-1 ring-slate-200">
            <div className="flex justify-between gap-3 text-muted-foreground">
              <span>Identidad visual</span>
              <span className="tabular-nums">$12,000.00</span>
            </div>
            <div className="mt-2 flex justify-between gap-3 text-muted-foreground">
              <span>Landing page</span>
              <span className="tabular-nums">$18,500.00</span>
            </div>
            <div className="mt-3 flex justify-between gap-3 border-t pt-3 font-medium">
              <span>Total (IVA 16 %)</span>
              <span className="tabular-nums">$35,380.00</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            El color y el logo son del negocio que cotiza, no de {APP_NAME}.
          </p>
        </div>
      </div>
    </div>
  )
}
