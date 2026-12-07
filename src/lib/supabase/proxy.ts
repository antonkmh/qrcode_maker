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

  // If a recovery/signup PKCE code lands on Site URL `/`, forward it to callback.
  if (pathname === "/" && searchParams.has("code")) {
    const callbackUrl = request.nextUrl.clone()
    callbackUrl.pathname = "/auth/callback"
    if (!callbackUrl.searchParams.get("next")) {
      // Prefer password update for orphaned recovery codes; signup should
      // use an explicit redirectTo with next=/dashboard.
      callbackUrl.searchParams.set("next", "/auth/update-password")
    }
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
  if (user && !isEmailVerified(user) && !pathname.startsWith("/auth")) {
    await supabase.auth.signOut()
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
