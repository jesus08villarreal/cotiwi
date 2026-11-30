import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { keyboardInset } from "./combobox-popup"

describe("keyboardInset", () => {
  it("es 0 si el viewport cubre la ventana", () => {
    assert.equal(keyboardInset(844, 844, 0), 0)
  })

  it("mide el teclado cuando el visualViewport encoge", () => {
    assert.equal(keyboardInset(844, 480, 0), 364)
  })
})
