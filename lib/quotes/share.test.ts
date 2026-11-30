import assert from "node:assert/strict"
import { afterEach, describe, it } from "node:test"
import {
  canSharePdfFile,
  isShareAbort,
  pdfFileFromBlob,
  quoteShareText,
  quoteWhatsAppUrl,
  sendBuiltQuotePdf,
} from "./share"

const quote = { number: "Q-0007", client_name: "Taller Sol", total: 1160 }

function pdfBuilt() {
  const blob = new Blob(["%PDF-1.4"], { type: "application/pdf" })
  const file = pdfFileFromBlob(blob, "Cotiwi-Q-0007-taller-sol.pdf")
  return {
    blob,
    file,
    filename: "Cotiwi-Q-0007-taller-sol.pdf",
    text: quoteShareText(quote),
  }
}

type ClickedLink = { href: string; download: string; target: string }

function installDom() {
  const clicks: ClickedLink[] = []
  const original = {
    document: globalThis.document,
    navigator: globalThis.navigator,
    window: globalThis.window,
    createObjectURL: URL.createObjectURL,
    revokeObjectURL: URL.revokeObjectURL,
  }

  URL.createObjectURL = () => "blob:cotiwi-pdf"
  URL.revokeObjectURL = () => undefined

  const body = {
    appendChild<T>(node: T) {
      return node
    },
    removeChild<T>(node: T) {
      return node
    },
  }

  globalThis.document = {
    body,
    createElement(tag: string) {
      if (tag !== "a") throw new Error(`unexpected element ${tag}`)
      const anchor = {
        href: "",
        download: "",
        target: "",
        rel: "",
        click() {
          clicks.push({ href: anchor.href, download: anchor.download, target: anchor.target })
        },
        remove() {},
      }
      return anchor
    },
  } as unknown as Document

  globalThis.window = { setTimeout: () => 0 } as unknown as Window & typeof globalThis

  return {
    clicks,
    restore() {
      globalThis.document = original.document
      Object.defineProperty(globalThis, "navigator", {
        configurable: true,
        value: original.navigator,
      })
      globalThis.window = original.window
      URL.createObjectURL = original.createObjectURL
      URL.revokeObjectURL = original.revokeObjectURL
    },
  }
}

function stubNavigator(value: Partial<Navigator> | undefined) {
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value,
  })
}

describe("quote share helpers", () => {
  afterEach(() => {
    stubNavigator(undefined)
  })

  it("arma el texto y el link de wa.me", () => {
    const text = quoteShareText(quote)
    assert.match(text, /Q-0007/)
    assert.match(text, /Taller Sol/)
    const url = quoteWhatsAppUrl(quote)
    assert.equal(url.startsWith("https://wa.me/?text="), true)
    assert.equal(decodeURIComponent(url.slice("https://wa.me/?text=".length)), text)
    assert.equal(quoteShareText({ ...quote, client_name: "  " }).includes("cliente"), true)
  })

  it("envuelve el blob en un File PDF", () => {
    const file = pdfFileFromBlob(new Blob(["x"]), "cotiza.pdf")
    assert.equal(file.type, "application/pdf")
    assert.equal(file.name, "cotiza.pdf")
  })

  it("detecta AbortError y canShare que tira", () => {
    const abort = new Error("cancel")
    abort.name = "AbortError"
    assert.equal(isShareAbort(abort), true)
    assert.equal(isShareAbort(new Error("no")), false)

    stubNavigator({
      canShare() {
        throw new TypeError("files")
      },
    } as unknown as Navigator)
    assert.equal(canSharePdfFile(pdfBuilt().file), false)
  })

  it("usa Web Share con el archivo PDF en el mismo tick", async () => {
    const dom = installDom()
    const shared: ShareData[] = []
    stubNavigator({
      canShare: () => true,
      async share(data: ShareData) {
        shared.push(data)
      },
    } as unknown as Navigator)
    const built = pdfBuilt()
    const pending = sendBuiltQuotePdf(built, quote)
    assert.equal(shared.length, 1)
    assert.deepEqual(shared[0]?.files, [built.file])
    assert.equal(await pending, "shared")
    assert.equal(dom.clicks.length, 0)
    dom.restore()
  })

  it("cae a blob + wa.me si no hay Web Share", async () => {
    const dom = installDom()
    stubNavigator({} as Navigator)
    const pending = sendBuiltQuotePdf(pdfBuilt(), quote)
    assert.equal(dom.clicks.some((click) => click.download.endsWith(".pdf")), true)
    assert.equal(
      dom.clicks.some((click) => click.href.startsWith("https://wa.me/?text=") && click.target === "_blank"),
      true
    )
    assert.equal(await pending, "whatsapp")
    dom.restore()
  })

  it("no abre wa.me si el usuario cancela el share", async () => {
    const dom = installDom()
    const abort = new Error("cancel")
    abort.name = "AbortError"
    stubNavigator({
      canShare: () => true,
      async share() {
        throw abort
      },
    } as unknown as Navigator)
    await assert.rejects(() => sendBuiltQuotePdf(pdfBuilt(), quote), abort)
    assert.equal(dom.clicks.length, 0)
    dom.restore()
  })
})
