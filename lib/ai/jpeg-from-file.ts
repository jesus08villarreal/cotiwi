const MAX_EDGE = 1600
const QUALITY = 0.8
const MAX_BYTES = 12 * 1024 * 1024

export async function jpegBlobFromFile(file: File): Promise<{ blob: Blob; mime: "image/jpeg" }> {
  if (!file.type.startsWith("image/") && file.type !== "") {
    throw new Error("Eso no es una foto")
  }
  if (file.size > MAX_BYTES) {
    throw new Error("La foto pesa demasiado")
  }

  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
  } catch {
    throw new Error("No pude leer esa foto. Prueba JPG o PNG.")
  }

  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) {
    bitmap.close()
    throw new Error("No se pudo preparar la foto")
  }
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (next) => {
        if (!next) reject(new Error("No pude leer esa foto. Prueba JPG o PNG."))
        else resolve(next)
      },
      "image/jpeg",
      QUALITY
    )
  })
  return { blob, mime: "image/jpeg" }
}
