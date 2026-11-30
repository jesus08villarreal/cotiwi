import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { APP_NAME } from "@/lib/product"
import { AppLogo } from "@/components/brand/app-logo"
import { cn } from "cn"

const OFICIOS = [
  "Refaccionaria",
  "Taller mecánico",
  "Plomería",
  "Eléctrico",
  "Hojalatería",
  "Aire acondicionado",
]

export function HomePage() {
  return (
    <div className="flex min-h-svh flex-col bg-[#FAFAF7] text-[#171717]">
      <header className="sticky top-0 z-40 border-b border-black/8 bg-[#FAFAF7]/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-2 px-4">
          <Link href="/" className="mr-auto flex min-h-11 items-center gap-2">
            <AppLogo className="size-8" />
            <span className="hidden text-sm font-semibold sm:inline">{APP_NAME}</span>
          </Link>
          <Link
            href="/login"
            className="hidden h-11 items-center px-2 text-sm font-medium sm:inline-flex"
          >
            Entrar
          </Link>
          <Link
            href="/signup"
            className={cn(buttonVariants(), "h-11 bg-[#0F766E] hover:bg-[#0F766E]/90")}
          >
            Crear
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-5xl gap-10 px-4 pb-12 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,20.5rem)] lg:items-center lg:gap-12 lg:pb-20 lg:pt-14">
          <div>
            <p className="text-sm font-medium text-[#0F766E]">Refaccionarias, talleres y oficios</p>
            <h1 className="mt-2 text-[1.85rem] font-semibold leading-[1.18] tracking-tight sm:text-4xl lg:text-[2.75rem]">
              Tus clientes te van
              <br />
              a ver más profesional.
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-[#171717]/70">
              Un PDF serio, con tu nombre.
              <br />
              Lo armas en el celular y se lo mandas por WhatsApp.
            </p>
            <ul className="mt-5 space-y-2 text-sm font-medium">
              <li className="flex min-h-11 items-center gap-2 rounded-xl bg-white px-3 ring-1 ring-black/8">
                <span className="size-2 shrink-0 rounded-full bg-[#0F766E]" />
                PDF que se ve de negocio, no un recado
              </li>
              <li className="flex min-h-11 items-center gap-2 rounded-xl bg-white px-3 ring-1 ring-black/8">
                <span className="size-2 shrink-0 rounded-full bg-[#0F766E]" />
                Lo haces en el celular, en el mostrador
              </li>
              <li className="flex min-h-11 items-center gap-2 rounded-xl bg-white px-3 ring-1 ring-black/8">
                <span className="size-2 shrink-0 rounded-full bg-[#25D366]" />
                Se lo mandas por WhatsApp
              </li>
            </ul>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center">
              <Link
                href="/signup"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "min-h-12 justify-center bg-[#0F766E] hover:bg-[#0F766E]/90"
                )}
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
                Entrar
              </Link>
            </div>
            <p className="mt-4 text-sm text-[#171717]/55">Gratis para empezar. Correo y contraseña. Sin tarjeta.</p>
          </div>
          <QuotePhone />
        </section>

        <section className="border-y border-black/8 bg-white">
          <div className="mx-auto flex w-full max-w-5xl flex-wrap gap-2 px-4 py-6">
            {OFICIOS.map((item) => (
              <span
                key={item}
                className="inline-flex min-h-11 items-center rounded-full bg-[#FAFAF7] px-4 text-sm ring-1 ring-black/8"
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
                d: "Piezas, mano de obra y precio. Como siempre, pero queda por escrito.",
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
              <li key={step.n} className="rounded-2xl bg-white p-5 ring-1 ring-black/8">
                <p className="text-sm font-semibold text-[#0F766E]">{step.n}</p>
                <h3 className="mt-2 text-base font-semibold">{step.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#171717]/65">{step.d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-t border-black/8 bg-[#0F766E] px-4 py-12 text-center text-white sm:py-16">
          <h2 className="mx-auto max-w-lg text-2xl font-semibold tracking-tight sm:text-3xl">
            La siguiente que mandes,
            <br />
            que se vea profesional.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-white/80">
            PDF serio, en el celular, por WhatsApp. Para el mostrador y la calle.
          </p>
          <Link
            href="/signup"
            className={cn(
              buttonVariants({ size: "lg" }),
              "mt-7 min-h-12 justify-center bg-white text-[#0F766E] hover:bg-white/90"
            )}
          >
            Crear cuenta
          </Link>
        </section>
      </main>

      <footer className="border-t border-black/8 bg-[#FAFAF7]">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-start justify-between gap-3 px-4 py-6 text-sm text-[#171717]/55 sm:flex-row sm:items-center">
          <p className="flex items-center gap-2">
            <AppLogo className="size-7" alt="" />
            {APP_NAME}
          </p>
          <Link href="/terminos" className="inline-flex min-h-11 items-center hover:text-[#171717] hover:underline">
            Términos y condiciones
          </Link>
        </div>
      </footer>
    </div>
  )
}

function QuotePhone() {
  const color = "#0F766E"
  const rows = [
    { concept: "Juego de balatas delanteras", detail: "Nissan Versa 2018", total: "$1,280.00" },
    { concept: "Filtro de aceite + 4 L 5W-30", detail: "Marca de mostrador", total: "$780.00" },
    { concept: "Mano de obra", detail: "Cambio de aceite y balatas", total: "$450.00" },
  ]

  return (
    <div className="mx-auto w-full max-w-[22rem]">
      <div className="rounded-[1.75rem] bg-[#171717] p-2.5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.45)]">
        <div className="overflow-hidden rounded-[1.35rem] bg-[#F7F7F4]">
          <div className="flex items-center justify-between px-5 pt-3 text-[11px] font-medium text-[#171717]/55">
            <span>10:42</span>
            <span className="h-4 w-20 rounded-full bg-[#171717]" />
            <span>LTE</span>
          </div>

          <article className="px-3 pb-3 pt-2 text-[#1A1A1A]">
            <div className="overflow-hidden rounded-xl bg-white ring-1 ring-black/10">
              <div className="h-1.5" style={{ backgroundColor: color }} />
              <div className="space-y-3 px-3 py-3">
                <header className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="flex size-8 shrink-0 items-center justify-center text-[10px] font-semibold text-white"
                      style={{ backgroundColor: color }}
                    >
                      L20
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">Refacciones La 20</p>
                      <p className="text-[11px] text-slate-500">Guadalupe, N.L.</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-400">Cotización</p>
                    <p className="text-sm font-semibold tabular-nums" style={{ color }}>
                      Q-0081
                    </p>
                  </div>
                </header>

                <div className="border-y border-slate-200 py-2 text-[12px]">
                  <p className="text-[10px] text-slate-400">Cliente</p>
                  <p className="font-medium">Taller Hermanos Cruz</p>
                  <p className="text-slate-500">81 1234 5678</p>
                </div>

                <table className="w-full table-fixed text-left text-[12px]">
                  <thead>
                    <tr className="text-[10px] text-slate-400">
                      <th className="pb-1 font-medium">Concepto</th>
                      <th className="w-[5.4rem] pb-1 text-right font-medium">Importe</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.concept} className="border-t border-slate-100">
                        <td className="py-1.5 pr-2">
                          <p className="font-medium leading-snug">{row.concept}</p>
                          <p className="text-[11px] text-slate-500">{row.detail}</p>
                        </td>
                        <td className="py-1.5 text-right tabular-nums">{row.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="space-y-0.5 text-[12px]">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span className="tabular-nums">$2,510.00</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>IVA 16 %</span>
                    <span className="tabular-nums">$401.60</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-1.5 text-sm font-semibold">
                    <span>Total MXN</span>
                    <span className="tabular-nums">$2,911.60</span>
                  </div>
                </div>
              </div>
            </div>
          </article>

          <div className="border-t border-black/8 bg-white px-3 py-3">
            <div className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-3 text-sm font-semibold text-white">
              Enviar PDF por WhatsApp
            </div>
            <p className="mt-2 text-center text-[11px] text-[#171717]/45">cotizacion-Q-0081.pdf</p>
          </div>
        </div>
      </div>
    </div>
  )
}
