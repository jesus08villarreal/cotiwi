import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { isDecimalTyping, parseDecimalInput } from "./decimal"

describe("parseDecimalInput", () => {
  it("acepta punto y coma como decimal", () => {
    assert.equal(parseDecimalInput("1500.50"), 1500.5)
    assert.equal(parseDecimalInput("1,5"), 1.5)
    assert.equal(parseDecimalInput("12."), 12)
  })

  it("no convierte vacío ni punto suelto en 0", () => {
    assert.equal(parseDecimalInput(""), null)
    assert.equal(parseDecimalInput("."), null)
    assert.equal(parseDecimalInput("  "), null)
  })
})

describe("isDecimalTyping", () => {
  it("permite escribir el decimal a medias", () => {
    assert.equal(isDecimalTyping(""), true)
    assert.equal(isDecimalTyping("12."), true)
    assert.equal(isDecimalTyping("12,"), true)
    assert.equal(isDecimalTyping("12.a"), false)
  })
})
