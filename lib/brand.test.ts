import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { withCacheBust } from "./brand"

describe("withCacheBust", () => {
  it("deja la URL si no hay versión", () => {
    assert.equal(withCacheBust("https://cdn.example/logo.png"), "https://cdn.example/logo.png")
    assert.equal(withCacheBust("https://cdn.example/logo.png", null), "https://cdn.example/logo.png")
    assert.equal(withCacheBust("https://cdn.example/logo.png", ""), "https://cdn.example/logo.png")
  })

  it("agrega v= si no hay query", () => {
    assert.equal(
      withCacheBust("https://cdn.example/logo.png", "2026-11-30T06:00:00.000Z"),
      "https://cdn.example/logo.png?v=2026-11-30T06%3A00%3A00.000Z"
    )
  })

  it("agrega &v= si ya hay query", () => {
    assert.equal(
      withCacheBust("https://cdn.example/logo.png?download=1", "7"),
      "https://cdn.example/logo.png?download=1&v=7"
    )
  })
})
