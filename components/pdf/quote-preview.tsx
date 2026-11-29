import { formatDateMx, formatMxn } from "@/lib/money"
import { initials } from "@/lib/brand"
import { APP_LOGO_SRC, APP_NAME } from "@/lib/product"
import type { Quote, QuoteItem } from "@/lib/quotes/types"

type Props = {
  quote: Quote
  items: QuoteItem[]
  businessName: string
  primaryColor: string
  logoUrl: string | null
}

export function QuotePreview({ quote, items, businessName, primaryColor, logoUrl }: Props) {
  const color = primaryColor || "#0F766E"
  const sorted = [...items].sort((a, b) => a.position - b.position)

  return (
    <article
      className="relative overflow-hidden bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
      style={{ aspectRatio: "210 / 297" }}
    >
      <div className="h-1.5" style={{ backgroundColor: color }} />
      {quote.status === "draft" ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <span className="rotate-[-28deg] text-5xl font-bold tracking-[0.35em] text-slate-400/25 md:text-6xl">
            BORRADOR
          </span>
        </div>
      ) : null}

      <div className="relative space-y-4 p-6 text-[11px] sm:p-8 sm:text-xs">
        <header className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {logoUrl ? (
              <img src={logoUrl} alt="" className="h-12 max-w-[7rem] object-contain" />
            ) : (
              <div
                className="flex h-12 w-12 items-center justify-center text-sm font-semibold text-white"
                style={{ backgroundColor: color }}
              >
                {initials(businessName)}
              </div>
            )}
            <div>
              <p className="text-sm font-semibold">{businessName}</p>
              <p className="text-slate-500">Cotización</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-base font-semibold" style={{ color }}>
              {quote.number}
            </p>
            <p className="text-slate-500">Vigencia: {formatDateMx(quote.valid_until)}</p>
          </div>
        </header>
        <div className="h-0.5" style={{ backgroundColor: color }} />

        <div>
          <p className="text-slate-500">Cliente</p>
          <p className="font-medium">{quote.client_name || "—"}</p>
          {quote.client_company ? <p>{quote.client_company}</p> : null}
          {quote.client_email ? <p className="text-slate-500">{quote.client_email}</p> : null}
        </div>

        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="text-[10px] tracking-wide text-white" style={{ backgroundColor: color }}>
              <th className="px-2 py-1.5 font-medium">Concepto</th>
              <th className="px-2 py-1.5 font-medium">Descripción</th>
              <th className="px-2 py-1.5 text-right font-medium">Cant.</th>
              <th className="px-2 py-1.5 text-right font-medium">P. unitario</th>
              <th className="px-2 py-1.5 text-right font-medium">Importe</th>
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-2 py-3 text-slate-400">
                  Sin ítems
                </td>
              </tr>
            ) : (
              sorted.map((item, index) => (
                <tr key={item.id} className={index % 2 === 0 ? "bg-slate-50" : "bg-white"}>
                  <td className="px-2 py-1.5 font-medium">{item.concept || "—"}</td>
                  <td className="px-2 py-1.5 text-slate-500">{item.description}</td>
                  <td className="px-2 py-1.5 text-right tabular-nums">{item.quantity}</td>
                  <td className="px-2 py-1.5 text-right tabular-nums">{formatMxn(item.unit_price)}</td>
                  <td className="px-2 py-1.5 text-right tabular-nums">{formatMxn(item.line_total)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="ml-auto w-48 space-y-1">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatMxn(quote.subtotal)}</span>
          </div>
          {quote.discount_amount > 0 ? (
            <div className="flex justify-between text-slate-500">
              <span>Descuento</span>
              <span className="tabular-nums">-{formatMxn(quote.discount_amount)}</span>
            </div>
          ) : null}
          <div className="flex justify-between text-slate-500">
            <span>IVA {quote.tax_rate}%</span>
            <span className="tabular-nums">{formatMxn(quote.tax_amount)}</span>
          </div>
          <div className="flex justify-between border-t pt-1 text-sm font-semibold">
            <span>Total MXN</span>
            <span className="tabular-nums">{formatMxn(quote.total)}</span>
          </div>
        </div>

        {quote.notes ? (
          <div>
            <p className="font-semibold">Notas y condiciones</p>
            <p className="whitespace-pre-wrap text-slate-600">{quote.notes}</p>
          </div>
        ) : null}

        <p className="flex items-center gap-1.5 pt-4 text-[10px] text-slate-400">
          <img src={APP_LOGO_SRC} alt="" className="size-3.5 rounded-[3px] object-contain" />
          Generado con {APP_NAME}
        </p>
      </div>
    </article>
  )
}

export function QuotePreviewFrame(props: Props) {
  return (
    <div className="origin-top">
      <QuotePreview {...props} />
    </div>
  )
}
