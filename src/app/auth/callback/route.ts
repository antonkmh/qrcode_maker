import { NextResponse, type NextRequest } from "next/server"

import { safeNextPath } from "@/lib/safe-next-path"
import { createClient } from "@/lib/supabase/server"

/**
 * PKCE callback: exchanges ?code= for a session, then redirects safely.
 * Used by password recovery and other email links that return an auth code.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = safeNextPath(
    searchParams.get("next"),
    "/dashboard",
    origin
  )

  if (!code || code.length > 2048) {
    return NextResponse.redirect(
      new URL(
        `/auth/error?error=${encodeURIComponent("유효하지 않은 인증 코드입니다")}`,
        origin
      )
    )
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    return NextResponse.redirect(
      new URL(
        `/auth/error?error=${encodeURIComponent(error.message)}`,
        origin
      )
    )
  }

  return NextResponse.redirect(new URL(next, origin))
}
