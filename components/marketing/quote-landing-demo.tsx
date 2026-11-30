import { APP_NAME } from "@/lib/product"

const COLOR = "#0E4A43"

const ROWS = [
  { concept: "Juego de balatas delanteras", detail: "Nissan Versa 2018", qty: "1", price: "$1,280.00", total: "$1,280.00" },
  { concept: "Aceite 5W-30 + filtro", detail: "4 litros, marca de mostrador", qty: "1", price: "$780.00", total: "$780.00" },
  { concept: "Mano de obra", detail: "Cambio de aceite y balatas", qty: "1", price: "$450.00", total: "$450.00" },
]

export function QuoteLandingDemo() {
  return (
    <div className="mx-auto w-full max-w-[22.5rem]">
      <article className="overflow-hidden bg-white text-[#14201E] shadow-[0_18px_40px_-24px_rgba(14,74,67,0.45)] ring-1 ring-[#E4DDD2]">
        <div className="h-1.5" style={{ backgroundColor: COLOR }} />
        <div className="space-y-4 px-5 py-5 sm:px-6 sm:py-6">
          <header className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="flex size-10 shrink-0 items-center justify-center text-[11px] font-semibold text-white"
                style={{ backgroundColor: COLOR }}
              >
                L20
              </span>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold leading-tight">Refacciones La 20</p>
                <p className="text-xs text-[#5A6B67]">Guadalupe, N.L.</p>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#5A6B67]">Cotización</p>
              <p className="text-base font-semibold tabular-nums" style={{ color: COLOR }}>
                Q-0081
              </p>
            </div>
          </header>

          <div className="h-px" style={{ backgroundColor: COLOR }} />

          <div className="text-[13px]">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#5A6B67]">Cliente</p>
            <p className="font-medium">Taller Hermanos Cruz</p>
            <p className="text-[#5A6B67]">81 1234 5678</p>
          </div>

          <table className="w-full table-fixed text-left text-[13px]">
            <thead>
              <tr className="text-[10px] uppercase tracking-[0.12em] text-white" style={{ backgroundColor: COLOR }}>
                <th className="px-2 py-1.5 font-medium">Concepto</th>
                <th className="w-[5.6rem] px-2 py-1.5 text-right font-medium">Importe</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row, index) => (
                <tr key={row.concept} className={index % 2 === 0 ? "bg-[#F6F1E8]/70" : "bg-white"}>
                  <td className="px-2 py-2 pr-3">
                    <p className="font-medium leading-snug">{row.concept}</p>
                    <p className="text-[11px] text-[#5A6B67]">
                      {row.qty} × {row.price} · {row.detail}
                    </p>
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="ml-auto w-[11.5rem] space-y-1 text-[13px]">
            <div className="flex justify-between text-[#5A6B67]">
              <span>Subtotal</span>
              <span className="tabular-nums">$2,510.00</span>
            </div>
            <div className="flex justify-between text-[#5A6B67]">
              <span>IVA 16 %</span>
              <span className="tabular-nums">$401.60</span>
            </div>
            <div className="flex justify-between border-t border-[#E4DDD2] pt-1.5 text-[15px] font-semibold" style={{ color: COLOR }}>
              <span>Total MXN</span>
              <span className="tabular-nums">$2,911.60</span>
            </div>
          </div>

          <p className="pt-1 text-[10px] text-[#5A6B67]">Generado con {APP_NAME}</p>
        </div>
      </article>
      <p className="mt-3 text-center text-xs text-[#5A6B67]">Así se ve el PDF. Piezas, mano de obra e IVA.</p>
    </div>
  )
}
