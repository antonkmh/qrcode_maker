import { redirect } from "next/navigation"
import { type NextRequest } from "next/server"

import { isAllowedEmailOtpType } from "@/lib/auth"
import { safeNextPath } from "@/lib/safe-next-path"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const token_hash = searchParams.get("token_hash")
  const type = searchParams.get("type")
  const defaultNext =
    type === "recovery" ? "/auth/update-password" : "/dashboard"
  const next = safeNextPath(
    searchParams.get("next"),
    defaultNext,
    request.nextUrl.origin
  )

  // Reject missing/forged params early — do not accept arbitrary OTP types.
  if (!token_hash || token_hash.length > 512 || !isAllowedEmailOtpType(type)) {
    redirect(
      `/auth/error?error=${encodeURIComponent("유효하지 않은 인증 링크입니다")}`
    )
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.verifyOtp({
    type,
    token_hash,
  })

  if (error) {
    redirect(`/auth/error?error=${encodeURIComponent(error.message)}`)
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.email_confirmed_at) {
    redirect(
      `/auth/error?error=${encodeURIComponent("이메일 인증에 실패했습니다")}`
    )
  }

  redirect(next)
}
