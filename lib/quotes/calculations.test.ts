import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { calculateTotals, lineTotal, printableItems, roundMoney } from "./calculations"

describe("calculateTotals", () => {
  it("aplica descuento porcentual antes del IVA 16%", () => {
    const totals = calculateTotals(
      [
        { quantity: 2, unit_price: 1000 },
        { quantity: 1, unit_price: 500 },
      ],
      "percent",
      10,
      16
    )

    assert.equal(totals.subtotal, 2500)
    assert.equal(totals.discount_amount, 250)
    assert.equal(totals.tax_amount, 360)
    assert.equal(totals.total, 2610)
  })

  it("cap the amount discount at subtotal", () => {
    const totals = calculateTotals(
      [{ quantity: 1, unit_price: 100 }],
      "amount",
      500,
      16
    )
    assert.equal(totals.discount_amount, 100)
    assert.equal(totals.tax_amount, 0)
    assert.equal(totals.total, 0)
  })

  it("no aplica descuento si el tipo es none", () => {
    const totals = calculateTotals(
      [{ quantity: 1, unit_price: 100 }],
      "none",
      20,
      16
    )
    assert.equal(totals.discount_amount, 0)
    assert.equal(totals.tax_amount, 16)
    assert.equal(totals.total, 116)
  })
})

describe("lineTotal", () => {
  it("redondea a 2 decimales por línea", () => {
    assert.equal(lineTotal(3, 10.125), 30.38)
    assert.equal(roundMoney(10.125), 10.13)
  })
})

describe("printableItems", () => {
  it("omite filas vacías sin concepto, descripción ni importe", () => {
    const rows = printableItems([
      { concept: "", description: null, unit_price: 0, line_total: 0 },
      { concept: "Landing", description: null, unit_price: 8000, line_total: 8000 },
      { concept: "  ", description: "  ", unit_price: 0, line_total: 0 },
    ])
    assert.equal(rows.length, 1)
    assert.equal(rows[0].concept, "Landing")
  })
})
