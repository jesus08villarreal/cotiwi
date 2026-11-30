import { APP_NAME, COTIWI_TINTA } from "@/lib/product"
import { DEMO_BUSINESS, DEMO_CLIENT, DEMO_ITEMS } from "@/lib/onboarding"
import { calculateTotals, lineTotal } from "@/lib/quotes/calculations"
import { formatMxn } from "@/lib/money"

const priced = DEMO_ITEMS.map((item) => ({
  ...item,
  line_total: lineTotal(item.quantity, item.unit_price),
}))
const totals = calculateTotals(priced, "none", 0, 16)

export function QuoteLandingDemo() {
  return (
    <div className="mx-auto w-full min-w-0 max-w-full sm:max-w-[22.5rem]">
      <article className="overflow-hidden bg-white text-[#14201E] shadow-[0_12px_40px_rgba(14,74,67,0.08)] ring-1 ring-[#E8E8E6]">
        <div className="h-1.5" style={{ backgroundColor: COTIWI_TINTA }} />
        <div className="space-y-4 px-5 py-5 sm:px-6 sm:py-6">
          <header className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="flex size-10 shrink-0 items-center justify-center text-[11px] font-semibold text-white"
                style={{ backgroundColor: COTIWI_TINTA }}
              >
                {DEMO_BUSINESS.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold leading-tight">{DEMO_BUSINESS.name}</p>
                <p className="text-xs text-[#5A6B67]">{DEMO_BUSINESS.place}</p>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#5A6B67]">Cotización</p>
              <p className="text-base font-semibold tabular-nums" style={{ color: COTIWI_TINTA }}>
                Q-0081
              </p>
            </div>
          </header>

          <div className="h-px" style={{ backgroundColor: COTIWI_TINTA }} />

          <div className="text-[13px]">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#5A6B67]">Cliente</p>
            <p className="font-medium">{DEMO_CLIENT.name}</p>
            <p className="text-[#5A6B67]">Guadalupe, N.L. · 30 nov 2026</p>
          </div>

          <table className="w-full table-fixed text-left text-[13px]">
            <thead>
              <tr className="text-[10px] uppercase tracking-[0.12em] text-white" style={{ backgroundColor: COTIWI_TINTA }}>
                <th className="px-2 py-1.5 font-medium">Concepto</th>
                <th className="w-[5.6rem] px-2 py-1.5 text-right font-medium">Importe</th>
              </tr>
            </thead>
            <tbody>
              {priced.map((row, index) => (
                <tr key={row.concept} className={index % 2 === 0 ? "bg-[#F7F7F6]" : "bg-white"}>
                  <td className="px-2 py-2 pr-3">
                    <p className="font-medium leading-snug">{row.concept}</p>
                    <p className="text-[11px] text-[#5A6B67]">
                      {row.quantity} × {formatMxn(row.unit_price)} · {row.description}
                    </p>
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">{formatMxn(row.line_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="ml-auto w-[11.5rem] space-y-1 text-[13px]">
            <div className="flex justify-between text-[#5A6B67]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatMxn(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#5A6B67]">
              <span>IVA 16 %</span>
              <span className="tabular-nums">{formatMxn(totals.tax_amount)}</span>
            </div>
            <div className="flex justify-between border-t border-[#E8E8E6] pt-1.5 text-[15px] font-semibold" style={{ color: COTIWI_TINTA }}>
              <span>Total MXN</span>
              <span className="tabular-nums">{formatMxn(totals.total)}</span>
            </div>
          </div>

          <p className="pt-1 text-[10px] text-[#5A6B67]">Generado con {APP_NAME}</p>
        </div>
      </article>
      <p className="mt-3 text-center text-xs text-[#5A6B67]">Así se ve el PDF. Piezas, mano de obra e IVA.</p>
    </div>
  )
}
