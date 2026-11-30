import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { isOwnListPhotoPath, listPhotoObjectPath } from "./list-photos"
import { parseVisionPayload } from "./parse-model-items"
import { READ_LIST_STUB } from "./read-list"
import { reconcileSuggestions } from "./match-catalog"

describe("contrato read-list", () => {
  it("el stub tiene provider, items y transcript", () => {
    assert.equal(READ_LIST_STUB.provider, "stub")
    assert.ok(Array.isArray(READ_LIST_STUB.items))
    assert.equal(READ_LIST_STUB.transcript, "")
    assert.equal(READ_LIST_STUB.items.length, 0)
  })

  it("parsea el JSON de visión al mismo contrato de ítems", () => {
    const { lines, transcript } = parseVisionPayload(
      JSON.stringify({
        transcript: "balatas y aceite",
        items: [
          { concept: "balatas", quantity: 1, product_id: null, create_in_catalog: true },
          { concept: "Aceite 5W-30", quantity: 2 },
        ],
      })
    )
    assert.equal(transcript, "balatas y aceite")
    assert.equal(lines[0]?.concept, "balatas")
    assert.equal(lines[1]?.quantity, 2)
  })

  it("casa lo leído con el catálogo o lo marca para crear", () => {
    const items = reconcileSuggestions(
      [
        { concept: "Aceite 5W-30", quantity: 1 },
        { concept: "filtro de aire", quantity: 1, create_in_catalog: true },
      ],
      [
        {
          id: "p2",
          name: "Aceite 5W-30",
          description: "4 litros",
          unit_price: 480,
        },
      ]
    )
    assert.equal(items[0]?.source, "catalog")
    assert.equal(items[0]?.product_id, "p2")
    assert.equal(items[0]?.unit_price, 480)
    assert.equal(items[1]?.source, "new")
    assert.equal(items[1]?.create_in_catalog, true)
    assert.equal(items[1]?.unit_price, 0)
  })

  it("el path de la foto queda bajo el usuario", () => {
    const userId = "11111111-1111-1111-1111-111111111111"
    const companyId = "22222222-2222-2222-2222-222222222222"
    const path = listPhotoObjectPath(userId, companyId)
    assert.equal(isOwnListPhotoPath(userId, path), true)
    assert.equal(isOwnListPhotoPath(userId, "../secret.jpg"), false)
    assert.equal(isOwnListPhotoPath(userId, "otro/uid/a.jpg"), false)
    assert.match(path, /\.jpg$/)
  })
})
