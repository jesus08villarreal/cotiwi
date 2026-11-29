import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/env"
import { needsOnboarding } from "@/lib/onboarding"

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value)
        })
        supabaseResponse = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options)
        })
      },
    },
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const path = request.nextUrl.pathname
  const isApp = path === "/app" || path.startsWith("/app/")
  const isOnboarding = path === "/app/onboarding" || path.startsWith("/app/onboarding/")
  const isAuthPage =
    path === "/login" ||
    path === "/signup" ||
    path === "/signup/check-email" ||
    path === "/forgot-password"

  if (!user && isApp) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    url.searchParams.set("next", path)
    return NextResponse.redirect(url)
  }

  if (user && isAuthPage) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("onboarding_completed_at, active_company_id")
      .eq("id", user.id)
      .maybeSingle()
    const url = request.nextUrl.clone()
    url.pathname = needsOnboarding(profile) ? "/app/onboarding" : "/app"
    url.search = ""
    return NextResponse.redirect(url)
  }

  if (user && isApp && !isOnboarding) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("onboarding_completed_at, active_company_id")
      .eq("id", user.id)
      .maybeSingle()
    if (needsOnboarding(profile)) {
      const url = request.nextUrl.clone()
      url.pathname = "/app/onboarding"
      url.search = ""
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}
