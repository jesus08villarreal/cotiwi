import { formatMxn } from "@/lib/money"

export const TAX_PRESETS = [0, 8, 16]

export function TaxRateBar({
  taxRate,
  total,
  onChange,
}: {
  taxRate: number
  total: number
  onChange: (rate: number) => void
}) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex min-w-0 flex-1 items-center gap-1" role="group" aria-label="IVA">
        <span className="shrink-0 pr-0.5 text-sm text-muted-foreground">IVA</span>
        {TAX_PRESETS.map((rate) => (
          <button
            key={rate}
            type="button"
            aria-pressed={taxRate === rate}
            className={
              taxRate === rate
                ? "flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-colors duration-200"
                : "flex size-11 shrink-0 items-center justify-center rounded-lg text-sm font-medium text-muted-foreground ring-1 ring-foreground/15 transition-colors duration-200"
            }
            onClick={() => onChange(rate)}
          >
            {rate}%
          </button>
        ))}
        {TAX_PRESETS.includes(taxRate) ? null : (
          <span className="shrink-0 pl-0.5 text-sm font-medium tabular-nums">{taxRate}%</span>
        )}
      </div>
      <span key={total} className="quote-total-tick shrink-0 text-base font-semibold tabular-nums">
        {formatMxn(total)}
      </span>
    </div>
  )
}
