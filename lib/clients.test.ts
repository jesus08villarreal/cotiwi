import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { findClientByName, matchClients, type Client } from "./clients"

const sample: Client[] = [
  {
    id: "1",
    company_id: "c",
    user_id: "u",
    name: "Ana López",
    company_name: "Café Aurora",
    email: "ana@aurora.mx",
    phone: "81 1111 1111",
    created_at: "",
    updated_at: "",
  },
  {
    id: "2",
    company_id: "c",
    user_id: "u",
    name: "Luis Pérez",
    company_name: "Estudio Norte",
    email: "luis@norte.mx",
    phone: null,
    created_at: "",
    updated_at: "",
  },
]

describe("matchClients", () => {
  it("encuentra por nombre", () => {
    const rows = matchClients(sample, "ana")
    assert.equal(rows[0]?.name, "Ana López")
  })

  it("encuentra por empresa o correo", () => {
    assert.equal(matchClients(sample, "norte")[0]?.name, "Luis Pérez")
    assert.equal(matchClients(sample, "aurora.mx")[0]?.name, "Ana López")
  })
})

describe("findClientByName", () => {
  it("mata por nombre exacto, sin importar mayúsculas", () => {
    assert.equal(findClientByName(sample, "ana lópez")?.id, "1")
    assert.equal(findClientByName(sample, "Pedro"), null)
  })
})
