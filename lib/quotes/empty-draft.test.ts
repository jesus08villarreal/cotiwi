import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { DEFAULT_QUOTE_NOTES } from "../onboarding"
import { isAbandonedDraft, shouldReuseEmptyDraft } from "./empty-draft"

const emptyQuote = {
  status: "draft" as const,
  client_name: "",
  client_email: "",
  client_company: null,
  notes: DEFAULT_QUOTE_NOTES,
  ai_brief: null,
}

describe("isAbandonedDraft", () => {
  it("es true si el draft salió vacío del alta", () => {
    assert.equal(isAbandonedDraft(emptyQuote, []), true)
  })

  it("es false si hay cliente", () => {
    assert.equal(isAbandonedDraft({ ...emptyQuote, client_name: "Ana" }, []), false)
  })

  it("es false si un ítem tiene concepto", () => {
    assert.equal(
      isAbandonedDraft(emptyQuote, [
        { concept: "Logo", description: null, quantity: 1, unit_price: 0 },
      ]),
      false
    )
  })

  it("es false si ya no es borrador", () => {
    assert.equal(isAbandonedDraft({ ...emptyQuote, status: "final" }, []), false)
  })
})

describe("shouldReuseEmptyDraft", () => {
  it("reusa /app/quotes/new", () => {
    assert.equal(shouldReuseEmptyDraft("/app/quotes/new", null), true)
  })

  it("reusa el editor del draft vacío actual", () => {
    assert.equal(shouldReuseEmptyDraft("/app/quotes/abc", "abc"), true)
  })

  it("no reusa otro id ni el dashboard", () => {
    assert.equal(shouldReuseEmptyDraft("/app/quotes/abc", "zzz"), false)
    assert.equal(shouldReuseEmptyDraft("/app", "abc"), false)
    assert.equal(shouldReuseEmptyDraft("/app/quotes/abc", null), false)
  })
})
