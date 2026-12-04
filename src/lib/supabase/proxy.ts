import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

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

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  // Prevent CDNs / browsers from caching authenticated HTML.
  supabaseResponse.headers.set("Cache-Control", "private, no-store")

  const { url, key } = getSupabaseEnv()

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({
          request,
        })
        supabaseResponse.headers.set("Cache-Control", "private, no-store")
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

  // Validate the user with the Auth server so we never trust a stale cookie alone.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  if (!user && !isPublicPath(pathname)) {
    const redirectResponse = NextResponse.redirect(
      new URL(
        `/auth/login?next=${encodeURIComponent(pathname)}`,
        request.url
      )
    )
    redirectResponse.headers.set("Cache-Control", "private, no-store")
    // Copy refreshed cookies if any were set during getUser().
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value)
    })
    return redirectResponse
  }

  if (
    user &&
    (pathname === "/auth/login" ||
      pathname === "/auth/sign-up" ||
      pathname === "/auth/forgot-password")
  ) {
    const redirectResponse = NextResponse.redirect(
      new URL("/dashboard", request.url)
    )
    redirectResponse.headers.set("Cache-Control", "private, no-store")
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value)
    })
    return redirectResponse
  }

  return supabaseResponse
}
