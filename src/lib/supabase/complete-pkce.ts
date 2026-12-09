import type { User } from "@supabase/supabase-js"

import { createClient } from "@/lib/supabase/client"

function isBenignPkceRace(message: string) {
  const lower = message.toLowerCase()
  return (
    lower.includes("code verifier") ||
    lower.includes("pkce") ||
    lower.includes("both auth code and code verifier should be non-empty")
  )
}

/**
 * Finish a PKCE email/OAuth redirect.
 *
 * @supabase/ssr createBrowserClient sets detectSessionInUrl=true, so the
 * client often exchanges ?code= on create. A second exchangeCodeForSession
 * then fails with "PKCE code verifier not found" even though auth succeeded.
 * Prefer the existing session; only exchange once if needed.
 */
export async function completePkceFromUrlCode(code: string): Promise<{
  user: User | null
  error: string | null
}> {
  const supabase = createClient()

  const {
    data: { user: existingUser },
  } = await supabase.auth.getUser()
  if (existingUser) {
    return { user: existingUser, error: null }
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code)
  if (!error) {
    return { user: data.user, error: null }
  }

  // Auto-detect already consumed the verifier — session may still exist.
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (user) {
    return { user, error: null }
  }

  // Brief wait for in-flight detectSessionInUrl / auth state settle.
  const racedUser = await new Promise<User | null>((resolve) => {
    let done = false
    const finish = (value: User | null) => {
      if (done) return
      done = true
      subscription.unsubscribe()
      resolve(value)
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) finish(session.user)
    })

    window.setTimeout(() => {
      void supabase.auth.getUser().then(({ data: { user: lateUser } }) => {
        finish(lateUser)
      })
    }, 400)
  })

  if (racedUser) {
    return { user: racedUser, error: null }
  }

  if (isBenignPkceRace(error.message)) {
    return {
      user: null,
      error:
        "인증 세션을 찾지 못했습니다. 메일을 요청한 같은 브라우저에서 다시 열어 주세요.",
    }
  }

  return { user: null, error: error.message }
}
