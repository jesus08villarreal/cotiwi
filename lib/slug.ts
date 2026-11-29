export function clientSlug(name: string | null | undefined): string {
  const slug = (name ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)

  return slug || "sin-cliente"
}

export function quotePdfFilename(number: string, clientName: string): string {
  return `Cotiza-${number}-${clientSlug(clientName)}.pdf`
}
