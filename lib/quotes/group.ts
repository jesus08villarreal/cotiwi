import type { Quote } from "@/lib/quotes/types"

export type QuoteGroupBy = "date" | "client"

export type QuoteGroup = {
  key: string
  label: string
  quotes: Quote[]
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

export function dateGroupLabel(iso: string, now = new Date()): string {
  const day = startOfDay(new Date(iso))
  if (!Number.isFinite(day)) return "Anteriores"
  const today = startOfDay(now)
  const diff = Math.round((today - day) / 86_400_000)
  if (diff <= 0) return "Hoy"
  if (diff === 1) return "Ayer"
  if (diff < 7) return "Esta semana"
  return "Anteriores"
}

const DATE_ORDER = ["Hoy", "Ayer", "Esta semana", "Anteriores"]

export function groupQuotes(quotes: Quote[], by: QuoteGroupBy, now = new Date()): QuoteGroup[] {
  if (by === "client") {
    const buckets = new Map<string, Quote[]>()
    for (const quote of quotes) {
      const label = quote.client_name.trim() || "Sin cliente"
      const current = buckets.get(label) ?? []
      current.push(quote)
      buckets.set(label, current)
    }
    return [...buckets.entries()]
      .sort(([a], [b]) => {
        if (a === "Sin cliente") return 1
        if (b === "Sin cliente") return -1
        return a.localeCompare(b, "es")
      })
      .map(([label, rows]) => ({ key: label, label, quotes: rows }))
  }

  const buckets = new Map<string, Quote[]>()
  for (const quote of quotes) {
    const label = dateGroupLabel(quote.created_at, now)
    const current = buckets.get(label) ?? []
    current.push(quote)
    buckets.set(label, current)
  }
  return DATE_ORDER.filter((label) => buckets.has(label)).map((label) => ({
    key: label,
    label,
    quotes: buckets.get(label) ?? [],
  }))
}
