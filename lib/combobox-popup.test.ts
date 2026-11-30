import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  keyboardInset,
  placeCombobox,
  scrollDeltaToReveal,
  toFixedCss,
  visibleView,
} from "./combobox-popup"

describe("keyboardInset", () => {
  it("es 0 si el viewport cubre la ventana", () => {
    assert.equal(keyboardInset(844, 844, 0), 0)
  })

  it("mide el teclado cuando el visualViewport encoge", () => {
    assert.equal(keyboardInset(844, 480, 0), 364)
  })
})

describe("visibleView", () => {
  it("usa offsetTop del visualViewport, no el cielo", () => {
    const view = visibleView({ offsetTop: 120, offsetLeft: 0, height: 400, width: 390 }, 844, 390)
    assert.equal(view.top, 120)
    assert.equal(view.height, 400)
  })
})

describe("placeCombobox", () => {
  const view = { top: 0, left: 0, height: 844, width: 390 }

  it("abre pegado abajo del input si hay espacio", () => {
    const box = placeCombobox({ top: 120, left: 12, bottom: 176, width: 366 }, view)
    assert.equal(box.top, 182)
    assert.equal(box.width, 366)
  })

  it("si el teclado deja poco abajo, encoge; no se va al cielo", () => {
    const short = { top: 0, left: 0, height: 420, width: 390 }
    const anchor = { top: 320, left: 12, bottom: 376, width: 366 }
    const box = placeCombobox(anchor, short)
    assert.ok(Math.abs(box.top + box.maxHeight + 6 - anchor.top) < 1 || box.top === anchor.bottom + 6)
    assert.ok(box.top > 40, "no ancla al top de la pantalla")
  })

  it("con visualViewport scrolleado sigue pegado al input", () => {
    const vis = { top: 200, left: 0, height: 400, width: 390 }
    const anchor = { top: 280, left: 12, bottom: 336, width: 366 }
    const box = placeCombobox(anchor, vis)
    assert.equal(box.top, 342)
  })

  it("no se sale de 390px", () => {
    const box = placeCombobox({ top: 80, left: 20, bottom: 124, width: 400 }, view, { pad: 8 })
    assert.ok(box.left >= 8)
    assert.ok(box.left + box.width <= 382)
  })
})

describe("scrollDeltaToReveal", () => {
  it("no mueve si el campo ya cabe sobre el teclado", () => {
    assert.equal(
      scrollDeltaToReveal({ top: 120, bottom: 176 }, { top: 0, bottom: 480 }, 160),
      0
    )
  })

  it("sube el documento lo justo para ver el campo y el dropdown", () => {
    const dy = scrollDeltaToReveal({ top: 500, bottom: 556 }, { top: 0, bottom: 400 }, 160)
    assert.ok(dy > 0)
    assert.ok(500 - dy >= 64)
  })

  it("no usa center: si el campo está arriba, lo baja un poco", () => {
    const dy = scrollDeltaToReveal({ top: 10, bottom: 66 }, { top: 0, bottom: 400 }, 0)
    assert.ok(dy < 0)
  })
})

describe("toFixedCss", () => {
  it("resta el origen visual de iOS", () => {
    const css = toFixedCss({ top: 342, left: 12 }, { x: 0, y: 120 })
    assert.equal(css.top, 222)
    assert.equal(css.left, 12)
  })
})
