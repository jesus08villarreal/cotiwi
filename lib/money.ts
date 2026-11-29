const mxn = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
})

const mxnNumber = new Intl.NumberFormat("es-MX", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatMxn(value: number): string {
  return mxn.format(Number.isFinite(value) ? value : 0)
}

export function formatMxnNumber(value: number): string {
  return mxnNumber.format(Number.isFinite(value) ? value : 0)
}

export function formatDateMx(value: string | null | undefined): string {
  if (!value) return "—"
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date)
}
