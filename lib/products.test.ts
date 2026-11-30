import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  bestCatalogMatch,
  isNewProductName,
  matchProducts,
  shouldSaveNewProduct,
  type Product,
} from "./products"

const sample: Product[] = [
  {
    id: "1",
    company_id: "c",
    user_id: "u",
    name: "Identidad visual",
    description: "Logo y paleta",
    unit_price: 12000,
    created_at: "",
    updated_at: "",
  },
  {
    id: "2",
    company_id: "c",
    user_id: "u",
    name: "Landing page",
    description: null,
    unit_price: 18500,
    created_at: "",
    updated_at: "",
  },
]

describe("matchProducts", () => {
  it("prioriza lo que empieza igual", () => {
    const rows = matchProducts(sample, "la")
    assert.equal(rows[0]?.name, "Landing page")
  })

  it("encuentra por coincidencia interior", () => {
    const rows = matchProducts(sample, "visual")
    assert.equal(rows[0]?.name, "Identidad visual")
  })

  it("también busca en el detalle", () => {
    const rows = matchProducts(sample, "paleta")
    assert.equal(rows[0]?.name, "Identidad visual")
  })

  it("sin buscar muestra el catálogo completo si el límite alcanza", () => {
    const rows = matchProducts(sample, "", sample.length)
    assert.equal(rows.length, 2)
  })
})

describe("bestCatalogMatch", () => {
  it("elige el que empieza igual antes que uno que solo contiene", () => {
    assert.equal(bestCatalogMatch(sample, "la")?.name, "Landing page")
  })

  it("es null si no hay parecido de verdad", () => {
    assert.equal(bestCatalogMatch(sample, "balatas"), null)
  })
})

describe("isNewProductName", () => {
  it("es false si el nombre ya existe sin importar mayúsculas", () => {
    assert.equal(isNewProductName(sample, "  LANDING PAGE "), false)
  })

  it("es true si el concepto es nuevo", () => {
    assert.equal(isNewProductName(sample, "App iOS"), true)
  })
})

describe("shouldSaveNewProduct", () => {
  it("pide concepto nuevo y precio", () => {
    assert.equal(shouldSaveNewProduct(sample, "Balatas", 450), true)
    assert.equal(shouldSaveNewProduct(sample, "Balatas", 0), false)
    assert.equal(shouldSaveNewProduct(sample, "Landing page", 18500), false)
    assert.equal(shouldSaveNewProduct(sample, "  ", 100), false)
  })
})
