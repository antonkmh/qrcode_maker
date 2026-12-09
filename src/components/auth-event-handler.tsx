"use client"

import { useEffect } from "react"

import { createClient } from "@/lib/supabase/client"

/**
 * Catches recovery/signup auth that lands on the wrong page (often Site URL `/`)
 * and routes the user to the right screen before the home UI "sticks".
 */
export function AuthEventHandler() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""))
    const code = params.get("code")
    const type = params.get("type") ?? hash.get("type")
    const pathname = window.location.pathname

    // Orphaned auth codes on Site URL must not stay on the home page.
    if (code && pathname === "/") {
      const next = params.get("next") ?? "/auth/update-password"
      const target = new URL("/auth/callback", window.location.origin)
      target.searchParams.set("code", code)
      target.searchParams.set("next", next)
      window.location.replace(target.toString())
      return
    }

    if (
      type === "recovery" &&
      pathname !== "/auth/update-password" &&
      pathname !== "/auth/callback" &&
      pathname !== "/auth/confirm"
    ) {
      window.location.replace("/auth/update-password")
      return
    }

    // Avoid creating the browser client on callback/update-password while a
    // ?code= is present — createBrowserClient auto-exchanges it, and a second
    // exchange elsewhere races with "PKCE code verifier not found".
    if (
      code &&
      (pathname === "/auth/callback" || pathname === "/auth/update-password")
    ) {
      return
    }

    const supabase = createClient()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "PASSWORD_RECOVERY") return
      if (window.location.pathname === "/auth/update-password") return
      window.location.replace("/auth/update-password")
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  return null
}
