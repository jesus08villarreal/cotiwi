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
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-1" role="group" aria-label="IVA">
        <span className="pr-1 text-sm text-muted-foreground">IVA</span>
        {TAX_PRESETS.map((rate) => (
          <button
            key={rate}
            type="button"
            aria-pressed={taxRate === rate}
            className={
              taxRate === rate
                ? "flex size-11 items-center justify-center rounded-lg bg-primary text-sm font-medium text-primary-foreground"
                : "flex size-11 items-center justify-center rounded-lg text-sm font-medium text-muted-foreground ring-1 ring-foreground/15"
            }
            onClick={() => onChange(rate)}
          >
            {rate}%
          </button>
        ))}
        {TAX_PRESETS.includes(taxRate) ? null : (
          <span className="pl-1 text-sm font-medium tabular-nums">{taxRate}%</span>
        )}
      </div>
      <span className="shrink-0 text-lg font-semibold tabular-nums">{formatMxn(total)}</span>
    </div>
  )
}
