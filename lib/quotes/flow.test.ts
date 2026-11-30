import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  blankQuoteItem,
  canOpenQuoteFlowStep,
  hasClientName,
  hasFlowItems,
  initialQuoteFlowStep,
  quoteNeedsBlankItem,
  isBlankQuoteItem,
} from "./flow"

const emptyItem = { concept: "", description: null, unit_price: 0 }
const priced = { concept: "Balatas", description: null, unit_price: 450 }

describe("quote flow", () => {
  it("pide cliente si no hay nombre", () => {
    assert.equal(hasClientName(""), false)
    assert.equal(hasClientName("  "), false)
    assert.equal(hasClientName("Ana"), true)
    assert.equal(
      initialQuoteFlowStep({ clientName: "", items: [] }),
      "client"
    )
  })

  it("salta a ítems si ya hay cliente", () => {
    assert.equal(
      initialQuoteFlowStep({ clientName: "Ana", items: [] }),
      "items"
    )
  })

  it("abre PDF si viene con ?pdf=1", () => {
    assert.equal(
      initialQuoteFlowStep({ clientName: "", items: [], openPdf: true }),
      "pdf"
    )
  })

  it("no deja ver PDF sin cliente e ítems", () => {
    assert.equal(canOpenQuoteFlowStep("client", "", []), true)
    assert.equal(canOpenQuoteFlowStep("items", "", []), false)
    assert.equal(canOpenQuoteFlowStep("items", "Ana", []), true)
    assert.equal(canOpenQuoteFlowStep("pdf", "Ana", []), false)
    assert.equal(canOpenQuoteFlowStep("pdf", "Ana", [priced]), true)
  })

  it("detecta ítems con concepto o precio", () => {
    assert.equal(hasFlowItems([]), false)
    assert.equal(hasFlowItems([emptyItem]), false)
    assert.equal(hasFlowItems([priced]), true)
    assert.equal(hasFlowItems([{ concept: "", description: "detalle", unit_price: 0 }]), true)
  })

  it("pide un renglón en blanco si no hay ítems", () => {
    assert.equal(quoteNeedsBlankItem([]), true)
    assert.equal(quoteNeedsBlankItem([emptyItem]), false)
    const row = blankQuoteItem("q1", 0)
    assert.equal(row.quote_id, "q1")
    assert.equal(row.concept, "")
    assert.equal(row.quantity, 1)
  })

  it("oculta renglones vacíos en el flujo nativo de agregar", () => {
    assert.equal(isBlankQuoteItem(emptyItem), true)
    assert.equal(isBlankQuoteItem(priced), false)
    assert.equal(isBlankQuoteItem({ concept: "", description: "detalle", unit_price: 0 }), false)
  })
})
