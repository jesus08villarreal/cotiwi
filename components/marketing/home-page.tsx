import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { APP_LOGO_SRC, APP_NAME } from "@/lib/product"
import { cn } from "cn"

export function HomePage({ displayClass }: { displayClass: string }) {
  return (
    <div className="flex min-h-svh flex-col bg-[#0B1220] text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B1220]/90 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4">
          <Link href="/" className="flex min-h-11 items-center gap-2">
            <img src={APP_LOGO_SRC} alt="" className="size-8 rounded-[10px]" />
            <span className="text-sm font-medium tracking-wide">{APP_NAME}</span>
          </Link>
          <nav className="flex items-center gap-1">
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "min-h-11 text-white/80 hover:bg-white/10 hover:text-white"
              )}
            >
              Entrar
            </Link>
            <Link
              href="/signup"
              className={cn(buttonVariants(), "min-h-11 bg-white text-[#0B1220] hover:bg-white/90")}
            >
              Crear cuenta
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl gap-10 px-4 pb-16 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-16 lg:pb-24 lg:pt-20">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-white/55">
              Cotizaciones · México · MXN
            </p>
            <h1
              className={cn(
                displayClass,
                "mt-4 text-[2.15rem] font-medium leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[3.35rem]"
              )}
            >
              El documento que mandas al cliente, con tu marca.
            </h1>
            <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-white/70 sm:text-base">
              Tabla, IVA 16 %, vigencia y PDF A4. Sin Word, sin Excel, sin plantilla genérica.
              Lo que ves es lo que descargas.
            </p>
            <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              <Link
                href="/signup"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "min-h-12 justify-center bg-white text-[#0B1220] hover:bg-white/90"
                )}
              >
                Crear cuenta
              </Link>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "min-h-12 justify-center border-white/25 bg-transparent text-white hover:bg-white/10"
                )}
              >
                Entrar
              </Link>
            </div>
            <p className="mt-6 text-xs leading-relaxed text-white/45">
              Gratis para empezar. Correo y contraseña. Sin tarjeta.
            </p>
          </div>
          <QuoteSheet />
        </section>

        <section className="border-t border-white/10 bg-[#0E1730]">
          <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 sm:grid-cols-3 sm:gap-8 sm:py-10">
            {[
              { k: "MXN + IVA 16 %", v: "Totales en pesos, desglose fiscal claro. No es un CFDI." },
              { k: "Tu marca, no la nuestra", v: "Logo, color y nombre de cada negocio en el PDF." },
              { k: "Listo para enviar", v: "Vista previa fiel y descarga A4 el mismo día." },
            ].map((item) => (
              <div key={item.k}>
                <p className="text-sm font-medium text-white">{item.k}</p>
                <p className="mt-1 text-sm leading-relaxed text-white/55">{item.v}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-[#F4F1EA] text-[#0B1220]">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:py-20">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#253A6B]">
              Cómo se usa
            </p>
            <h2 className={cn(displayClass, "mt-3 max-w-xl text-3xl font-medium tracking-tight sm:text-4xl")}>
              De la marca al PDF, sin pelearte con el archivo.
            </h2>
            <ol className="mt-10 grid gap-8 sm:grid-cols-3">
              {[
                {
                  n: "01",
                  t: "Tu negocio",
                  d: "Nombre, logo, color y estilo. Quedan en el negocio, no en cada cotización.",
                },
                {
                  n: "02",
                  t: "Ítems y totales",
                  d: "Conceptos, cantidad, precio. El IVA y el descuento se calculan solos.",
                },
                {
                  n: "03",
                  t: "Enviar",
                  d: "Revisas la hoja A4, marcas final y descargas el mismo PDF que viste.",
                },
              ].map((step) => (
                <li key={step.n} className="border-t border-[#0B1220]/10 pt-5">
                  <p className="text-xs tabular-nums tracking-widest text-[#253A6B]">{step.n}</p>
                  <h3 className="mt-2 text-base font-medium">{step.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#0B1220]/65">{step.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-[#F4F1EA] text-[#0B1220]">
          <div className="mx-auto w-full max-w-6xl border-t border-[#0B1220]/10 px-4 py-16 sm:py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#253A6B]">
                Para quién
              </p>
              <h2 className={cn(displayClass, "mt-3 text-3xl font-medium tracking-tight sm:text-4xl")}>
                Estudios, consultoras y freelancers que cotizan en México.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#0B1220]/65 sm:text-base">
                Si vives de propuestas con precio, alcance e IVA, {APP_NAME} es el documento — no
                un CRM, no un inventario, no una factura. Varios negocios en la misma cuenta.
              </p>
            </div>
            <ul className="mt-10 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              {["Diseño e identidad", "Desarrollo y producto", "Consultoría", "Producción y contenido"].map(
                (item) => (
                  <li
                    key={item}
                    className="min-h-11 border border-[#0B1220]/10 bg-white px-4 py-3 text-[#0B1220]"
                  >
                    {item}
                  </li>
                )
              )}
            </ul>
          </div>
        </section>

        <section className="border-t border-white/10 bg-[#0B1220] px-4 py-16 text-center sm:py-20">
          <h2 className={cn(displayClass, "mx-auto max-w-xl text-3xl font-medium tracking-tight sm:text-4xl")}>
            La siguiente cotización ya no sale de una plantilla prestada.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm text-white/60">
            Crea la cuenta, arma tu marca y descarga un PDF con tu color.
          </p>
          <Link
            href="/signup"
            className={cn(
              buttonVariants({ size: "lg" }),
              "mt-8 min-h-12 justify-center bg-white text-[#0B1220] hover:bg-white/90"
            )}
          >
            Crear cuenta
          </Link>
        </section>
      </main>

      <footer className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-3 px-4 py-6 text-xs text-white/45 sm:flex-row sm:items-center">
          <p>
            {APP_NAME} · cotizaciones en MXN para México
          </p>
          <Link href="/terminos" className="inline-flex min-h-11 items-center hover:text-white hover:underline">
            Términos y condiciones
          </Link>
        </div>
      </footer>
    </div>
  )
}

function QuoteSheet() {
  const color = "#0F766E"
  const rows = [
    { concept: "Identidad visual", detail: "Logo, paleta y tipografías. 3 revisiones.", qty: "1", price: "$12,000.00", total: "$12,000.00" },
    { concept: "Landing page", detail: "Una página, copy base y handoff.", qty: "1", price: "$18,500.00", total: "$18,500.00" },
    { concept: "Acompañamiento", detail: "Dos sesiones de revisión.", qty: "1", price: "$4,500.00", total: "$4,500.00" },
  ]

  return (
    <div className="relative">
      <div className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-white/5 blur-2xl sm:-inset-8" />
      <article className="relative overflow-hidden rounded-sm bg-[#FBFBFA] text-[#1A1A1A] shadow-[0_24px_80px_-24px_rgba(0,0,0,0.55)] ring-1 ring-black/10">
        <div className="h-1.5" style={{ backgroundColor: color }} />
        <div className="space-y-5 px-4 py-5 sm:px-7 sm:py-7">
          <header className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="flex size-9 shrink-0 items-center justify-center text-[11px] font-semibold text-white sm:size-10"
                style={{ backgroundColor: color }}
              >
                EN
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold tracking-tight">Estudio Norte</p>
                <p className="text-[11px] text-slate-500">Ciudad de México</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400">
                Cotización
              </p>
              <p className="text-sm font-semibold tabular-nums" style={{ color }}>
                Q-0042
              </p>
              <p className="text-[11px] text-slate-500">29 nov 2026</p>
            </div>
          </header>

          <div className="grid gap-1 border-y border-slate-200 py-3 text-[12px] sm:grid-cols-2">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Cliente</p>
              <p className="font-medium">Café Aurora</p>
              <p className="text-slate-500">hola@cafeaurora.mx</p>
            </div>
            <div className="sm:text-right">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Vigencia</p>
              <p>29 dic 2026</p>
              <p className="text-slate-500">Borrador</p>
            </div>
          </div>

          <table className="w-full table-fixed text-left text-[12px]">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-slate-400">
                <th className="pb-2 font-medium">Concepto</th>
                <th className="hidden w-10 pb-2 font-medium sm:table-cell">Cant.</th>
                <th className="w-[5.5rem] pb-2 text-right font-medium">Importe</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.concept} className="border-t border-slate-100">
                  <td className="py-2.5 pr-2">
                    <p className="font-medium">{row.concept}</p>
                    <p className="text-[11px] leading-snug text-slate-500">{row.detail}</p>
                  </td>
                  <td className="hidden py-2.5 tabular-nums text-slate-500 sm:table-cell">{row.qty}</td>
                  <td className="py-2.5 text-right tabular-nums">{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="ml-auto w-full max-w-[14rem] space-y-1 text-[12px]">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span className="tabular-nums">$35,000.00</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>IVA 16 %</span>
              <span className="tabular-nums">$5,600.00</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-semibold">
              <span>Total MXN</span>
              <span className="tabular-nums">$40,600.00</span>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-500">
            Vigencia de 30 días. Precios en MXN. 50 % al aceptar, el resto contra entrega.
          </p>
          <p className="text-[10px] text-slate-400">Generado con {APP_NAME}</p>
        </div>
      </article>
    </div>
  )
}
