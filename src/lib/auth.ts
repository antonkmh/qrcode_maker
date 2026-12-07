import type { EmailOtpType, User } from "@supabase/supabase-js"

/** OTP types accepted by /auth/confirm — reject anything else. */
export const ALLOWED_EMAIL_OTP_TYPES = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
] as const satisfies readonly EmailOtpType[]

export type AllowedEmailOtpType = (typeof ALLOWED_EMAIL_OTP_TYPES)[number]

export function isAllowedEmailOtpType(
  value: string | null
): value is AllowedEmailOtpType {
  return (
    typeof value === "string" &&
    (ALLOWED_EMAIL_OTP_TYPES as readonly string[]).includes(value)
  )
}

export function isEmailVerified(user: User | null | undefined) {
  return Boolean(user?.email_confirmed_at)
}

export const MIN_PASSWORD_LENGTH = 8
