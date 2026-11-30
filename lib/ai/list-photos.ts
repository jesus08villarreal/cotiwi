export const LIST_PHOTOS_BUCKET = "list-photos"

export function listPhotoObjectPath(userId: string, companyId: string): string {
  return `${userId}/${companyId}/${crypto.randomUUID()}.jpg`
}

export function isOwnListPhotoPath(userId: string, path: string): boolean {
  if (!path || path.includes("..") || path.startsWith("/") || path.includes("\\")) {
    return false
  }
  return path.startsWith(`${userId}/`) && path.length < 400
}
