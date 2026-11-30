import { formatMxn } from "@/lib/money"
import type { Quote } from "@/lib/quotes/types"

export function TotalsPanel({ quote }: { quote: Quote }) {
  return (
    <div className="ml-auto w-full max-w-xs space-y-1.5 rounded-xl bg-slate-50 p-4 text-sm ring-1 ring-foreground/10">
      <div className="flex justify-between text-muted-foreground">
        <span>Subtotal</span>
        <span className="tabular-nums">{formatMxn(quote.subtotal)}</span>
      </div>
      {quote.discount_amount > 0 ? (
        <div className="flex justify-between text-muted-foreground">
          <span>Descuento</span>
          <span className="tabular-nums">-{formatMxn(quote.discount_amount)}</span>
        </div>
      ) : null}
      <div className="flex justify-between text-muted-foreground">
        <span>IVA {quote.tax_rate}%</span>
        <span className="tabular-nums">{formatMxn(quote.tax_amount)}</span>
      </div>
      <div className="flex justify-between border-t pt-2 text-base font-semibold">
        <span>Total MXN</span>
        <span className="tabular-nums">{formatMxn(quote.total)}</span>
      </div>
    </div>
  )
}
