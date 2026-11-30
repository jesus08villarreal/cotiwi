import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { DEMO_CLIENT, DEMO_ITEMS } from "./onboarding"
import { calculateTotals, lineTotal } from "./quotes/calculations"

describe("demo de oficio", () => {
  it("es un taller, no un estudio", () => {
    assert.match(DEMO_CLIENT.name, /Taller/)
    assert.equal(DEMO_ITEMS.length, 3)
    assert.match(DEMO_ITEMS[0].concept, /balatas/i)
  })

  it("el PDF de ejemplo suma lo de la landing", () => {
    const priced = DEMO_ITEMS.map((item) => ({
      quantity: item.quantity,
      unit_price: item.unit_price,
      line_total: lineTotal(item.quantity, item.unit_price),
    }))
    const totals = calculateTotals(priced, "none", 0, 16)
    assert.equal(totals.subtotal, 2510)
    assert.equal(totals.tax_amount, 401.6)
    assert.equal(totals.total, 2911.6)
  })
})
