export function parseDecimalInput(raw: string): number | null {
  const normalized = raw.trim().replace(/,/g, ".")
  if (normalized === "" || normalized === ".") return null
  if (!/^\d*\.?\d*$/.test(normalized)) return null
  const n = Number(normalized)
  return Number.isFinite(n) ? n : null
}

export function isDecimalTyping(raw: string): boolean {
  const normalized = raw.replace(/,/g, ".")
  return normalized === "" || /^\d*\.?\d*$/.test(normalized)
}
