import { formatDateMx, formatMxn } from "@/lib/money"
import { initials } from "@/lib/brand"
import { APP_NAME } from "@/lib/product"
import { AppLogo } from "@/components/brand/app-logo"
import { printableItems } from "@/lib/quotes/calculations"
import { parseQuoteTemplate } from "@/lib/quotes/templates"
import type { Quote, QuoteItem, QuoteTemplateId } from "@/lib/quotes/types"
import { cn } from "cn"

type Props = {
  quote: Quote
  items: QuoteItem[]
  businessName: string
  primaryColor: string
  logoUrl: string | null
  template?: QuoteTemplateId | string | null
  fluid?: boolean
}

function BrandMark({
  logoUrl,
  businessName,
  color,
  size = "md",
  rounded = true,
}: {
  logoUrl: string | null
  businessName: string
  color: string
  size?: "sm" | "md" | "lg"
  rounded?: boolean
}) {
  const box = size === "lg" ? "size-14 text-base" : size === "sm" ? "size-8 text-[10px]" : "size-12 text-sm"
  if (logoUrl) {
    return (
      <span className={cn("inline-flex overflow-hidden bg-white", box, rounded ? "rounded-md" : "")}>
        <img src={logoUrl} alt="" className="size-full object-contain" />
      </span>
    )
  }
  return (
    <div
      className={cn("flex items-center justify-center font-semibold text-white", box, rounded ? "rounded-md" : "")}
      style={{ backgroundColor: color }}
    >
      {initials(businessName)}
    </div>
  )
}

function ItemsStack({
  items,
  template,
}: {
  items: QuoteItem[]
  template: QuoteTemplateId
}) {
  if (items.length === 0) {
    return <p className="py-2 text-slate-400">Sin conceptos</p>
  }
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div
          key={item.id}
          className={cn(
            "flex items-start justify-between gap-3 border-b border-slate-100 py-2",
            template === "editorial" && "border-dotted border-slate-300"
          )}
        >
          <div className="min-w-0">
            <p className={cn("font-medium", template === "editorial" && "font-[Times,Times_New_Roman,serif]")}>
              {item.concept || "—"}
            </p>
            {item.description ? <p className="text-slate-500">{item.description}</p> : null}
            <p className="text-slate-400">
              {item.quantity} × {formatMxn(item.unit_price)}
            </p>
          </div>
          <p className="shrink-0 tabular-nums">{formatMxn(item.line_total)}</p>
        </div>
      ))}
    </div>
  )
}

function ItemsTable({
  items,
  template,
  color,
}: {
  items: QuoteItem[]
  template: QuoteTemplateId
  color: string
}) {
  const head =
    template === "minimal"
      ? "border-b text-[9px] uppercase tracking-[0.18em] text-slate-500"
        : template === "editorial"
        ? "border-b border-slate-300 text-[9px] font-[Times,Times_New_Roman,serif] uppercase tracking-[0.22em] text-slate-700"
        : template === "bold"
          ? "text-[9px] font-bold uppercase tracking-wide text-white"
          : "text-[9px] font-medium uppercase tracking-wide text-white"
  const headStyle =
    template === "minimal" || template === "editorial" ? undefined : { backgroundColor: color }
  const row = (index: number) =>
    template === "minimal"
      ? "border-b border-slate-100"
      : template === "editorial"
        ? "border-b border-dotted border-slate-300"
        : index % 2 === 0
          ? "bg-slate-50"
          : "bg-white"

  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className={head} style={headStyle}>
          <th className="px-2 py-1.5 font-medium">Concepto</th>
          <th className="px-2 py-1.5 font-medium">Descripción</th>
          <th className="px-2 py-1.5 text-right font-medium">Cant.</th>
          <th className="px-2 py-1.5 text-right font-medium">P. unitario</th>
          <th className="px-2 py-1.5 text-right font-medium">Importe</th>
        </tr>
      </thead>
      <tbody>
        {items.length === 0 ? (
          <tr>
            <td colSpan={5} className="px-2 py-3 text-slate-400">
              Sin conceptos
            </td>
          </tr>
        ) : (
          items.map((item, index) => (
            <tr key={item.id} className={row(index)}>
              <td className={cn("px-2 py-1.5 font-medium", template === "editorial" && "font-[Times,Times_New_Roman,serif]")}>
                {item.concept || "—"}
              </td>
              <td className="px-2 py-1.5 text-slate-500">{item.description}</td>
              <td className="px-2 py-1.5 text-right tabular-nums">{item.quantity}</td>
              <td className="px-2 py-1.5 text-right tabular-nums">{formatMxn(item.unit_price)}</td>
              <td className="px-2 py-1.5 text-right tabular-nums">{formatMxn(item.line_total)}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  )
}

function Totals({ quote, template, color }: { quote: Quote; template: QuoteTemplateId; color: string }) {
  return (
    <div className={cn("ml-auto w-48 space-y-1", template === "minimal" && "w-44")}>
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
      <div
        className={cn(
          "flex justify-between pt-1 text-sm font-semibold",
          template === "minimal" ? "border-t border-slate-200" : "border-t",
          template === "bold" && "text-base"
        )}
        style={template === "bold" || template === "classic" ? { color } : undefined}
      >
        <span>Total MXN</span>
        <span className="tabular-nums">{formatMxn(quote.total)}</span>
      </div>
    </div>
  )
}

function Footer() {
  return (
    <p className="flex items-center gap-1.5 pt-4 text-[10px] text-slate-400">
      <AppLogo className="size-3.5" alt="" />
      Generado con {APP_NAME}
    </p>
  )
}

export function QuotePreview({
  quote,
  items,
  businessName,
  primaryColor,
  logoUrl,
  template,
  fluid = false,
}: Props) {
  const color = primaryColor || "#0F766E"
  const kind = parseQuoteTemplate(template)
  const sorted = printableItems(items).sort((a, b) => a.position - b.position)
  const sheet =
    kind === "editorial"
      ? "font-[Times,Times_New_Roman,serif]"
      : kind === "minimal"
        ? "font-[Helvetica,Arial,sans-serif] tracking-tight"
        : "font-[Helvetica,Arial,sans-serif]"

  return (
    <article
      className={cn(
        "relative overflow-hidden bg-white text-slate-900 shadow-sm ring-1 ring-slate-200 transition-all duration-300",
        sheet
      )}
      style={fluid ? undefined : { aspectRatio: "210 / 297" }}
    >
      {kind === "classic" ? <div className="h-1.5 transition-colors duration-300" style={{ backgroundColor: color }} /> : null}
      {kind === "bold" ? <div className="h-2.5 transition-colors duration-300" style={{ backgroundColor: color }} /> : null}
      {kind === "editorial" ? (
        <div className="absolute inset-y-0 left-0 w-1.5 transition-colors duration-300" style={{ backgroundColor: color }} />
      ) : null}

      {quote.status === "draft" ? (
        <div
          className="pointer-events-none absolute inset-x-8 overflow-hidden"
          style={{ top: "38%" }}
        >
          <span
            className={cn(
              "block rotate-[-28deg] text-center font-bold tracking-[0.35em] text-slate-400/[0.18]",
              kind === "bold" ? "text-6xl" : "text-5xl",
              kind === "editorial"
                ? "font-[Times,Times_New_Roman,serif] tracking-[0.2em]"
                : "font-[Helvetica,Arial,sans-serif]"
            )}
          >
            BORRADOR
          </span>
        </div>
      ) : null}

      <div
        className={cn(
          "relative space-y-4",
          fluid ? "text-sm" : "text-[11px] sm:text-xs",
          kind === "minimal" ? "p-8 sm:p-10" : "p-6 sm:p-8",
          kind === "editorial" && "pl-8 sm:pl-10"
        )}
      >
        {kind === "bold" ? (
          <header
            className="-mx-6 -mt-6 flex items-end justify-between gap-4 px-6 py-5 text-white sm:-mx-8 sm:-mt-8 sm:px-8"
            style={{ backgroundColor: color }}
          >
            <div className="flex items-center gap-3">
              <BrandMark logoUrl={logoUrl} businessName={businessName} color="#0f172a" rounded={false} />
              <div>
                <p className="text-base font-black tracking-tight">{businessName}</p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/80">Cotización</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black leading-none">{quote.number}</p>
              <p className="mt-1 text-[10px] text-white/80">Vigencia: {formatDateMx(quote.valid_until)}</p>
            </div>
          </header>
        ) : null}

        {kind === "minimal" ? (
          <header className="flex items-start justify-between gap-4">
            <div>
              <BrandMark logoUrl={logoUrl} businessName={businessName} color={color} size="sm" />
              <p className="mt-3 text-lg font-light tracking-tight">{businessName}</p>
              <p className="text-[10px] uppercase tracking-[0.25em] text-slate-400">Cotización</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium" style={{ color }}>
                {quote.number}
              </p>
              <p className="text-slate-400">Vigencia {formatDateMx(quote.valid_until)}</p>
            </div>
          </header>
        ) : null}

        {kind === "editorial" ? (
          <header className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-slate-400">Cotización</p>
              <p className="mt-1 text-2xl leading-tight">{businessName}</p>
            </div>
            <div className="text-right">
              <BrandMark logoUrl={logoUrl} businessName={businessName} color={color} size="sm" rounded={false} />
              <p className="mt-2 text-lg">{quote.number}</p>
              <p className="text-slate-500">Vigencia: {formatDateMx(quote.valid_until)}</p>
            </div>
          </header>
        ) : null}

        {kind === "classic" ? (
          <header className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <BrandMark logoUrl={logoUrl} businessName={businessName} color={color} />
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
        ) : null}

        {kind === "classic" ? <div className="h-0.5 transition-colors duration-300" style={{ backgroundColor: color }} /> : null}
        {kind === "minimal" ? <div className="h-px bg-slate-200" /> : null}

        <div className={kind === "editorial" ? "grid grid-cols-2 gap-6" : ""}>
          <div>
            <p className="text-[10px] uppercase tracking-wide text-slate-400">Cliente</p>
            <p className="font-medium">{quote.client_name || "—"}</p>
            {quote.client_company ? <p>{quote.client_company}</p> : null}
            {quote.client_email ? <p className="text-slate-500">{quote.client_email}</p> : null}
          </div>
        </div>

        <div className="sm:hidden">
          <ItemsStack items={sorted} template={kind} />
        </div>
        <div className="hidden sm:block">
          <ItemsTable items={sorted} template={kind} color={color} />
        </div>
        <Totals quote={quote} template={kind} color={color} />

        {quote.notes ? (
          <div>
            <p className={cn("font-semibold", kind === "editorial" && "font-[Times,Times_New_Roman,serif]")}>Notas y condiciones</p>
            <p className="whitespace-pre-wrap text-slate-600">{quote.notes}</p>
          </div>
        ) : null}

        <Footer />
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
