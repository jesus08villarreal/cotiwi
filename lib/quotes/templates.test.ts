import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { parseQuoteTemplate, QUOTE_TEMPLATES } from "./templates"

describe("parseQuoteTemplate", () => {
  it("acepta los 4 estilos", () => {
    assert.equal(QUOTE_TEMPLATES.length, 4)
    assert.equal(parseQuoteTemplate("classic"), "classic")
    assert.equal(parseQuoteTemplate("minimal"), "minimal")
    assert.equal(parseQuoteTemplate("bold"), "bold")
    assert.equal(parseQuoteTemplate("editorial"), "editorial")
  })

  it("cae a classic si el valor es inválido", () => {
    assert.equal(parseQuoteTemplate(null), "classic")
    assert.equal(parseQuoteTemplate("neon"), "classic")
  })
})
