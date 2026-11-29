import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { postAuthPath } from "@/lib/onboarding"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = searchParams.get("next") ?? "/app"
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || origin
  const safeNext = next.startsWith("/") ? next : "/app"

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      const { data: brand } = user
        ? await supabase
            .from("brand_settings")
            .select("business_name")
            .eq("user_id", user.id)
            .maybeSingle()
        : { data: null }
      const dest = postAuthPath(brand?.business_name, safeNext)
      return NextResponse.redirect(`${appUrl}${dest}`)
    }
  }

  return NextResponse.redirect(`${appUrl}/login?error=auth`)
}
