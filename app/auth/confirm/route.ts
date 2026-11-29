import { NextResponse } from "next/server"
import type { EmailOtpType } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/server"
import { postAuthPath } from "@/lib/onboarding"
import { getAppUrl } from "@/lib/app-url"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const tokenHash = searchParams.get("token_hash")
  const type = searchParams.get("type") as EmailOtpType | null
  const next = searchParams.get("next")
  const appUrl = getAppUrl(origin)

  if (tokenHash && type) {
    const supabase = await createClient()
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
    if (!error) {
      if (type === "recovery" || next === "/auth/reset-password") {
        return NextResponse.redirect(`${appUrl}/auth/reset-password`)
      }
      const {
        data: { user },
      } = await supabase.auth.getUser()
      const { data: brand } = user
        ? await supabase
            .from("brand_settings")
            .select("business_name, onboarding_completed_at")
            .eq("user_id", user.id)
            .maybeSingle()
        : { data: null }
      const dest = postAuthPath(brand, next)
      return NextResponse.redirect(`${appUrl}${dest}`)
    }
  }

  return NextResponse.redirect(`${appUrl}/login?error=expired`)
}
