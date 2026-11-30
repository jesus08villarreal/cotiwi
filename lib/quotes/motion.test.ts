import assert from "node:assert/strict"
import { afterEach, describe, it } from "node:test"
import {
  QUOTE_ROW_MS,
  QUOTE_STEP_MS,
  prefersReducedMotion,
  quoteRowDelay,
  quoteStepDelay,
  revealQuoteItem,
  scrollQuoteToTop,
} from "./motion"

describe("quote motion", () => {
  const original = {
    window: globalThis.window,
    document: globalThis.document,
  }

  afterEach(() => {
    globalThis.window = original.window
    globalThis.document = original.document
  })

  it("respeta reduced motion y usa delays cortos", () => {
    globalThis.window = {
      matchMedia: () => ({ matches: false }),
    } as unknown as Window & typeof globalThis
    assert.equal(prefersReducedMotion(), false)
    assert.equal(quoteStepDelay(), QUOTE_STEP_MS)
    assert.equal(quoteRowDelay(), QUOTE_ROW_MS)

    globalThis.window = {
      matchMedia: () => ({ matches: true }),
    } as unknown as Window & typeof globalThis
    assert.equal(prefersReducedMotion(), true)
    assert.equal(quoteStepDelay(), 0)
    assert.equal(quoteRowDelay(), 0)
  })

  it("sube al tope y acerca la fila nueva sin centrar", () => {
    const scrolled: Array<{ x: number; y: number }> = []
    const views: Array<{ block: string; inline: string }> = []
    globalThis.window = {
      scrollTo(x: number, y: number) {
        scrolled.push({ x, y })
      },
    } as unknown as Window & typeof globalThis
    globalThis.document = {
      querySelector() {
        return {
          scrollIntoView(options: ScrollIntoViewOptions) {
            views.push({
              block: String(options.block),
              inline: String(options.inline),
            })
          },
        }
      },
    } as unknown as Document

    scrollQuoteToTop()
    revealQuoteItem("lab-item-1")
    assert.deepEqual(scrolled, [{ x: 0, y: 0 }])
    assert.deepEqual(views, [{ block: "nearest", inline: "nearest" }])
  })
})
