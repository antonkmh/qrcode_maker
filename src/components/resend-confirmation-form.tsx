"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/client"

export function ResendConfirmationForm() {
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)
    setMessage(null)

    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim().toLowerCase(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      })
      if (error) throw error
      // Generic success copy avoids revealing whether the email is registered.
      setMessage(
        "해당 이메일로 인증 메일을 다시 보냈습니다. 받은편지함과 스팸함을 확인해 주세요."
      )
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleResend} className="flex flex-col gap-4">
      <div className="grid gap-2">
        <Label htmlFor="resend-email">인증 메일 다시 받기</Label>
        <Input
          id="resend-email"
          type="email"
          placeholder="m@example.com"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {message && <p className="text-sm text-primary">{message}</p>}
      <Button type="submit" variant="outline" disabled={isLoading}>
        {isLoading ? "전송 중..." : "인증 메일 재전송"}
      </Button>
    </form>
  )
}
