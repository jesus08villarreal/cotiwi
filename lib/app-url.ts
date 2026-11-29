const PROD_APP_URL = "https://cotiwi.vercel.app"

function stripSlash(url: string): string {
  return url.replace(/\/$/, "")
}

function isLocalhost(url: string): boolean {
  return /localhost|127\.0\.0\.1/i.test(url)
}

/** Canonical public URL. Production never falls back to localhost. */
export function getAppUrl(requestOrigin?: string): string {
  const env = process.env.NEXT_PUBLIC_APP_URL
    ? stripSlash(process.env.NEXT_PUBLIC_APP_URL)
    : ""

  if (process.env.NODE_ENV === "production") {
    if (env && !isLocalhost(env)) return env
    return PROD_APP_URL
  }

  if (env) return env
  if (requestOrigin) return stripSlash(requestOrigin)
  if (typeof window !== "undefined") return stripSlash(window.location.origin)
  return "http://localhost:3000"
}

export function authCallbackUrl(next: string): string {
  const dest = next.startsWith("/") ? next : `/${next}`
  return `${getAppUrl()}/auth/callback?next=${encodeURIComponent(dest)}`
}
