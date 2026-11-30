import type { DiscountType, QuoteItem, QuoteTotals } from "@/lib/quotes/types"

export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function lineTotal(quantity: number, unitPrice: number): number {
  return roundMoney(quantity * unitPrice)
}

export function calculateTotals(
  items: Pick<QuoteItem, "quantity" | "unit_price">[],
  discountType: DiscountType,
  discountValue: number,
  taxRate: number
): QuoteTotals {
  const subtotal = roundMoney(
    items.reduce((sum, item) => sum + lineTotal(item.quantity, item.unit_price), 0)
  )

  let discount_amount = 0
  if (discountType === "percent") {
    discount_amount = roundMoney((subtotal * discountValue) / 100)
  } else if (discountType === "amount") {
    discount_amount = roundMoney(Math.min(discountValue, subtotal))
  }

  const taxable = roundMoney(subtotal - discount_amount)
  const tax_amount = roundMoney((taxable * taxRate) / 100)
  const total = roundMoney(taxable + tax_amount)

  return { subtotal, discount_amount, tax_amount, total }
}

export function canMarkFinal(
  clientName: string,
  items: Pick<QuoteItem, "concept" | "line_total">[]
): boolean {
  const hasClient = clientName.trim().length > 0
  const hasPricedItem = items.some(
    (item) => item.concept.trim().length > 0 && item.line_total > 0
  )
  return hasClient && hasPricedItem
}

export function isPrintableItem(
  item: Pick<QuoteItem, "concept" | "description" | "unit_price" | "line_total">
): boolean {
  return (
    item.concept.trim().length > 0 ||
    Boolean(item.description?.trim()) ||
    item.unit_price > 0 ||
    item.line_total > 0
  )
}

export function printableItems<
  T extends Pick<QuoteItem, "concept" | "description" | "unit_price" | "line_total">,
>(items: T[]): T[] {
  return items.filter(isPrintableItem)
}
