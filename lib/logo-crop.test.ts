import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { clampPan, coverScale, cropSourceRect } from "./logo-crop"

describe("logo crop", () => {
  it("cubre el cuadrado con el lado corto", () => {
    assert.equal(coverScale(1000, 500, 280), 280 / 500)
  })

  it("el recorte centrado de una imagen ancha es un cuadrado al medio", () => {
    const { sx, sy, sw, sh } = cropSourceRect(1000, 500, 280, 1, 0, 0)
    assert.equal(sw, 500)
    assert.equal(sh, 500)
    assert.equal(sx, 250)
    assert.equal(sy, 0)
  })

  it("el pan no deja huecos", () => {
    const pan = clampPan(1000, 500, 280, 1, -9999, 0)
    const { sx, sw } = cropSourceRect(1000, 500, 280, 1, pan.x, pan.y)
    assert.ok(sx >= 0)
    assert.ok(sx + sw <= 1000)
  })
})
