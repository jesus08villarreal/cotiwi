import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { dateGroupLabel, groupQuotes } from "./group"
import type { Quote } from "./types"

function quote(partial: Partial<Quote> & Pick<Quote, "id" | "client_name" | "created_at">): Quote {
  return {
    user_id: "u",
    company_id: "c",
    number: "Q-0001",
    status: "draft",
    client_id: null,
    client_email: "",
    client_company: null,
    notes: null,
    valid_until: null,
    tax_rate: 16,
    discount_type: "none",
    discount_value: 0,
    subtotal: 0,
    discount_amount: 0,
    tax_amount: 0,
    total: 0,
    ai_brief: null,
    stripe_checkout_session_id: null,
    stripe_payment_intent_id: null,
    payment_status: "unpaid",
    updated_at: partial.created_at,
    ...partial,
  }
}

describe("dateGroupLabel", () => {
  const now = new Date("2026-11-29T18:00:00")
  it("agrupa hoy, ayer y anteriores", () => {
    assert.equal(dateGroupLabel("2026-11-29T08:00:00", now), "Hoy")
    assert.equal(dateGroupLabel("2026-11-28T08:00:00", now), "Ayer")
    assert.equal(dateGroupLabel("2026-11-25T08:00:00", now), "Esta semana")
    assert.equal(dateGroupLabel("2026-10-01T08:00:00", now), "Anteriores")
  })
})

describe("groupQuotes", () => {
  const now = new Date("2026-11-29T18:00:00")
  const rows = [
    quote({ id: "1", client_name: "Taller Cruz", created_at: "2026-11-29T10:00:00" }),
    quote({ id: "2", client_name: "", created_at: "2026-11-28T10:00:00" }),
    quote({ id: "3", client_name: "Taller Cruz", created_at: "2026-10-01T10:00:00" }),
  ]

  it("agrupa por fecha en orden", () => {
    const groups = groupQuotes(rows, "date", now)
    assert.deepEqual(
      groups.map((group) => group.label),
      ["Hoy", "Ayer", "Anteriores"]
    )
  })

  it("agrupa por cliente y deja sin cliente al final", () => {
    const groups = groupQuotes(rows, "client", now)
    assert.equal(groups[0]?.label, "Taller Cruz")
    assert.equal(groups[0]?.quotes.length, 2)
    assert.equal(groups[1]?.label, "Sin cliente")
  })
})
