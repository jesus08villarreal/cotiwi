import { readFile, writeFile, copyFile } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const root = path.resolve(import.meta.dirname, "..")
const svgPath = path.join(root, "public", "logo-cotiwi.svg")
const svg = await readFile(svgPath)

async function png(size, dest) {
  const buffer = await sharp(svg, { density: 384 })
    .resize(size, size, { fit: "contain", background: { r: 15, g: 118, b: 110, alpha: 1 } })
    .png({ compressionLevel: 9 })
    .toBuffer()
  await writeFile(dest, buffer)
}

await png(32, path.join(root, "public", "favicon-32.png"))
await png(180, path.join(root, "public", "apple-touch-icon.png"))
await png(512, path.join(root, "public", "logo-cotiwi.png"))
await copyFile(svgPath, path.join(root, "app", "icon.svg"))
console.log("logo rasters written")
