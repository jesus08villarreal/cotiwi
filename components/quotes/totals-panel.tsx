import { formatMxn } from "@/lib/money"
import type { Quote } from "@/lib/quotes/types"

export function TotalsPanel({ quote }: { quote: Quote }) {
  return (
    <div className="w-full space-y-1.5 text-sm lg:ml-auto lg:max-w-xs lg:rounded-xl lg:bg-slate-50 lg:p-4 lg:ring-1 lg:ring-foreground/10">
      <div className="flex justify-between text-muted-foreground">
        <span>Subtotal</span>
        <span key={quote.subtotal} className="quote-total-tick tabular-nums">
          {formatMxn(quote.subtotal)}
        </span>
      </div>
      {quote.discount_amount > 0 ? (
        <div className="flex justify-between text-muted-foreground">
          <span>Descuento</span>
          <span key={quote.discount_amount} className="quote-total-tick tabular-nums">
            -{formatMxn(quote.discount_amount)}
          </span>
        </div>
      ) : null}
      <div className="flex justify-between text-muted-foreground">
        <span>IVA {quote.tax_rate}%</span>
        <span key={quote.tax_amount} className="quote-total-tick tabular-nums">
          {formatMxn(quote.tax_amount)}
        </span>
      </div>
      <div className="hidden justify-between border-t pt-2 text-base font-semibold lg:flex">
        <span>Total MXN</span>
        <span key={quote.total} className="quote-total-tick tabular-nums">
          {formatMxn(quote.total)}
        </span>
      </div>
    </div>
  )
}
