"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

import { safeNextPath } from "@/lib/safe-next-path"
import { completePkceFromUrlCode } from "@/lib/supabase/complete-pkce"

type CallbackClientProps = {
  code: string | null
  next: string | null
  errorDescription: string | null
}

export function CallbackClient({
  code,
  next,
  errorDescription,
}: CallbackClientProps) {
  const router = useRouter()
  const [message, setMessage] = useState("인증을 처리하는 중입니다...")

  useEffect(() => {
    let cancelled = false

    const finish = async () => {
      if (errorDescription) {
        router.replace(
          `/auth/error?error=${encodeURIComponent(errorDescription)}`
        )
        return
      }

      if (!code || code.length > 2048) {
        router.replace(
          `/auth/error?error=${encodeURIComponent("유효하지 않은 인증 코드입니다")}`
        )
        return
      }

      const destination = safeNextPath(next, "/auth/update-password")
      const { user, error } = await completePkceFromUrlCode(code)

      if (cancelled) return

      if (!user) {
        setMessage(error ?? "인증에 실패했습니다")
        router.replace(
          `/auth/error?error=${encodeURIComponent(error ?? "인증에 실패했습니다")}`
        )
        return
      }

      router.replace(destination)
      router.refresh()
    }

    void finish()

    return () => {
      cancelled = true
    }
  }, [code, errorDescription, next, router])

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6">
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  )
}
