export async function logoToDataUrl(url: string | null | undefined): Promise<string | null> {
  if (!url) return null

  try {
    const response = await fetch(url, { cache: "no-store" })
    if (!response.ok) return null
    const blob = await response.blob()
    if (blob.type.includes("svg")) return null

    return await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null)
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}
