"use client"

import { useEffect } from "react"

import { createClient } from "@/lib/supabase/client"

/**
 * Handles recovery sessions that land on the wrong page (e.g. Site URL `/`
 * with a PKCE code or hash tokens) and sends the user to the password form.
 */
export function AuthEventHandler() {
  useEffect(() => {
    const supabase = createClient()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        if (window.location.pathname !== "/auth/update-password") {
          window.location.replace("/auth/update-password")
        }
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  return null
}
