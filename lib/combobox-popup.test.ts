import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { keyboardInset, placeCombobox } from "./combobox-popup"

describe("keyboardInset", () => {
  it("es 0 si el viewport cubre la ventana", () => {
    assert.equal(keyboardInset(844, 844, 0), 0)
  })

  it("mide el teclado cuando el visualViewport encoge", () => {
    assert.equal(keyboardInset(844, 480, 0), 364)
  })
})

describe("placeCombobox", () => {
  const view = { top: 0, left: 0, height: 844, width: 390 }

  it("abre abajo si hay espacio", () => {
    const box = placeCombobox({ top: 120, left: 12, bottom: 176, width: 366 }, view)
    assert.equal(box.top, 182)
    assert.equal(box.width, 366)
    assert.ok(box.maxHeight >= 96)
  })

  it("abre arriba si el teclado deja poco espacio abajo", () => {
    const short = { top: 0, left: 0, height: 420, width: 390 }
    const box = placeCombobox({ top: 280, left: 12, bottom: 336, width: 366 }, short)
    assert.ok(box.top < 280)
    assert.ok(box.maxHeight >= 96)
  })

  it("no se sale de 390px", () => {
    const box = placeCombobox({ top: 80, left: 20, bottom: 124, width: 400 }, view, { pad: 8 })
    assert.ok(box.left >= 8)
    assert.ok(box.left + box.width <= 382)
  })
})
