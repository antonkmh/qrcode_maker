import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

import { isEmailVerified } from "@/lib/auth"
import type { Database } from "@/lib/database.types"

function isPublicPath(pathname: string) {
  if (pathname === "/") return true
  if (pathname.startsWith("/auth")) return true
  return false
}

function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  if (!url || !key) {
    throw new Error("Missing Supabase environment variables")
  }

  return { url, key }
}

function withNoStore(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-store")
  return response
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = withNoStore(
    NextResponse.next({
      request,
    })
  )

  const { url, key } = getSupabaseEnv()
  const { pathname, searchParams } = request.nextUrl

  // Failed email links often land on Site URL `/` with error params.
  if (
    pathname === "/" &&
    (searchParams.has("error") || searchParams.has("error_code"))
  ) {
    const errorUrl = request.nextUrl.clone()
    errorUrl.pathname = "/auth/error"
    const description =
      searchParams.get("error_description") ??
      searchParams.get("error_code") ??
      searchParams.get("error") ??
      "인증 링크가 만료되었거나 유효하지 않습니다"
    errorUrl.search = `?error=${encodeURIComponent(description)}`
    return withNoStore(NextResponse.redirect(errorUrl))
  }

  // Auth codes that fall back to Site URL `/` must not render the home page.
  if (pathname === "/" && searchParams.has("code")) {
    const callbackUrl = request.nextUrl.clone()
    callbackUrl.pathname = "/auth/callback"
    if (!callbackUrl.searchParams.get("next")) {
      callbackUrl.searchParams.set("next", "/auth/update-password")
    }
    return withNoStore(NextResponse.redirect(callbackUrl))
  }

  // Ensure callback without next still reaches the password form for recovery.
  if (
    pathname === "/auth/callback" &&
    searchParams.has("code") &&
    !searchParams.get("next")
  ) {
    const callbackUrl = request.nextUrl.clone()
    callbackUrl.searchParams.set("next", "/auth/update-password")
    return withNoStore(NextResponse.redirect(callbackUrl))
  }

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        supabaseResponse = withNoStore(
          NextResponse.next({
            request,
          })
        )
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        )
      },
    },
    global: {
      fetch: (input, init = {}) =>
        fetch(input, {
          ...init,
          cache: "no-store",
        }),
    },
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const copyCookies = (target: NextResponse) => {
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      target.cookies.set(cookie.name, cookie.value)
    })
    return withNoStore(target)
  }

  // Unverified sessions must not reach protected app routes.
  // Do not signOut here — that wipes the PKCE code verifier and breaks
  // the email confirmation link in the same browser.
  if (user && !isEmailVerified(user) && !pathname.startsWith("/auth")) {
    const redirectResponse = NextResponse.redirect(
      new URL("/auth/verify-email", request.url)
    )
    return copyCookies(redirectResponse)
  }

  if (!user && !isPublicPath(pathname)) {
    const redirectResponse = NextResponse.redirect(
      new URL(
        `/auth/login?next=${encodeURIComponent(pathname)}`,
        request.url
      )
    )
    return copyCookies(redirectResponse)
  }

  // Keep update-password reachable during recovery sessions.
  if (
    user &&
    isEmailVerified(user) &&
    (pathname === "/auth/login" ||
      pathname === "/auth/sign-up" ||
      pathname === "/auth/verify-email" ||
      pathname === "/auth/sign-up-success")
  ) {
    const redirectResponse = NextResponse.redirect(
      new URL("/dashboard", request.url)
    )
    return copyCookies(redirectResponse)
  }

  return supabaseResponse
}
