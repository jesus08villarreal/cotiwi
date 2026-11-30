import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { matchBriefToCatalog, reconcileSuggestions, splitBrief } from "./match-catalog"
import type { Product } from "@/lib/products"

const catalog: Product[] = [
  {
    id: "p1",
    company_id: "c",
    user_id: "u",
    name: "Juego de balatas delanteras",
    description: "Nissan Versa",
    unit_price: 1280,
    created_at: "",
    updated_at: "",
  },
  {
    id: "p2",
    company_id: "c",
    user_id: "u",
    name: "Aceite 5W-30",
    description: "4 litros",
    unit_price: 480,
    created_at: "",
    updated_at: "",
  },
  {
    id: "p3",
    company_id: "c",
    user_id: "u",
    name: "Mano de obra",
    description: null,
    unit_price: 450,
    created_at: "",
    updated_at: "",
  },
]

describe("splitBrief", () => {
  it("parte balatas, aceite y mano de obra", () => {
    assert.deepEqual(splitBrief("balatas, aceite y mano de obra"), [
      "balatas",
      "aceite",
      "mano de obra",
    ])
  })
})

describe("matchBriefToCatalog", () => {
  it("usa productos del negocio y propone lo que no existe", () => {
    const items = matchBriefToCatalog("balatas, aceite y filtro de aire", catalog)
    assert.equal(items[0]?.source, "catalog")
    assert.equal(items[0]?.concept, "Juego de balatas delanteras")
    assert.equal(items[0]?.unit_price, 1280)
    assert.equal(items[1]?.source, "catalog")
    assert.equal(items[1]?.concept, "Aceite 5W-30")
    assert.equal(items[2]?.source, "new")
    assert.equal(items[2]?.create_in_catalog, true)
    assert.equal(items[2]?.concept, "filtro de aire")
    assert.equal(items[2]?.unit_price, 0)
  })

  it("no duplica un nombre que ya está en el catálogo", () => {
    const items = reconcileSuggestions(
      [
        { concept: "Mano de obra", product_id: null, create_in_catalog: true },
        { concept: "mano de obra" },
      ],
      catalog
    )
    assert.equal(items.length, 1)
    assert.equal(items[0]?.source, "catalog")
    assert.equal(items[0]?.product_id, "p3")
  })
})
