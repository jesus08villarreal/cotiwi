const MAX_EDGE = 1280
const QUALITY = 0.72
const MAX_BYTES = 12 * 1024 * 1024

export async function jpegDataUrlFromFile(file: File): Promise<{ dataUrl: string; mime: "image/jpeg" }> {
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
  const dataUrl = canvas.toDataURL("image/jpeg", QUALITY)
  if (!dataUrl.startsWith("data:image/jpeg")) {
    throw new Error("No pude leer esa foto. Prueba JPG o PNG.")
  }
  return { dataUrl, mime: "image/jpeg" }
}
