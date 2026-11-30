import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { isNewProductName, matchProducts, type Product } from "./products"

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
})

describe("isNewProductName", () => {
  it("es false si el nombre ya existe sin importar mayúsculas", () => {
    assert.equal(isNewProductName(sample, "  LANDING PAGE "), false)
  })

  it("es true si el concepto es nuevo", () => {
    assert.equal(isNewProductName(sample, "App iOS"), true)
  })
})
