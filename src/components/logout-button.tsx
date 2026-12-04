"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"

export function LogoutButton() {
  const [isLoading, setIsLoading] = useState(false)

  const logout = async () => {
    setIsLoading(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    // Full reload clears App Router cache so the next account cannot see
    // a previously rendered dashboard payload.
    window.location.assign("/auth/login")
  }

  return (
    <Button variant="outline" onClick={logout} disabled={isLoading}>
      {isLoading ? "로그아웃 중..." : "로그아웃"}
    </Button>
  )
}
