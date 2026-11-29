import Link from "next/link"
import { CheckIcon, FileTextIcon, SparklesIcon, PaletteIcon } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { APP_LOGO_SRC, APP_NAME } from "@/lib/product"
import { cn } from "cn"

export default function HomePage() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5">
        <Link href="/" className="flex items-center gap-2">
          <img src={APP_LOGO_SRC} alt={APP_NAME} className="size-10 rounded-[12px] shadow-sm" />
        </Link>
        <nav className="flex items-center gap-2">
          <Link href="/login" className={cn(buttonVariants({ variant: "ghost" }))}>
            Entrar
          </Link>
          <Link href="/signup" className={cn(buttonVariants())}>
            Crear cuenta
          </Link>
        </nav>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-20 pt-8">
        <section className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-medium text-teal-800">Cotizaciones para freelancers y consultores</p>
            <h1 className="font-heading text-4xl font-semibold tracking-tight text-slate-900 md:text-5xl">
              Una cotización que se ve cara, en minutos.
            </h1>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              Logo, color de marca, tabla clara, IVA 16 % y un PDF limpio. Sin Word, sin Excel.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className={cn(buttonVariants({ size: "lg" }))}>
                Crear cuenta
              </Link>
              <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
                Entrar
              </Link>
            </div>
            <ul className="mt-8 space-y-2 text-sm text-slate-600">
              {[
                "Ítems rápidos y totales automáticos en MXN",
                "Preview al vuelo y descarga en PDF",
                "Tu logo y color en cada cotización",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckIcon className="size-4 text-teal-700" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-foreground/10">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <div className="h-1.5 bg-teal-700" />
              <div className="space-y-4 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Cotización</p>
                    <p className="font-medium text-teal-800">Q-0001</p>
                  </div>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                    BORRADOR
                  </span>
                </div>
                <div className="rounded-lg bg-white p-3 text-sm ring-1 ring-slate-200">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Identidad visual</span>
                    <span>$12,000.00</span>
                  </div>
                  <div className="mt-2 flex justify-between text-muted-foreground">
                    <span>Landing page</span>
                    <span>$18,500.00</span>
                  </div>
                  <div className="mt-3 flex justify-between border-t pt-3 font-medium">
                    <span>Total (IVA 16 %)</span>
                    <span>$35,380.00</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-20 grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: FileTextIcon,
              title: "Tabla rápida",
              body: "Agrega ítems con teclado, reordena y deja que Cotiwi calcule subtotal, descuento e IVA.",
            },
            {
              icon: PaletteIcon,
              title: "Tu marca",
              body: "Logo, color primario y nombre del negocio en la vista previa y en el PDF.",
            },
            {
              icon: SparklesIcon,
              title: "Desglose con IA",
              body: "Describe el trabajo y obtén un desglose de ítems. Tú pones los precios.",
            },
          ].map((feature) => (
            <div key={feature.title} className="rounded-2xl bg-white p-5 ring-1 ring-foreground/10">
              <feature.icon className="mb-3 size-5 text-teal-700" />
              <h2 className="font-medium">{feature.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{feature.body}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        Cotiwi · cotizaciones en MXN para México
      </footer>
    </div>
  )
}
