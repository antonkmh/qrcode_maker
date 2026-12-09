"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MIN_PASSWORD_LENGTH } from "@/lib/auth"
import { createClient } from "@/lib/supabase/client"
import { completePkceFromUrlCode } from "@/lib/supabase/complete-pkce"
import { cn } from "@/lib/utils"

export function UpdatePasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const [isChecking, setIsChecking] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const supabase = createClient()
    let cancelled = false

    const prepareSession = async () => {
      // Support PKCE links that land directly on this page with ?code=
      const params = new URLSearchParams(window.location.search)
      const code = params.get("code")
      if (code) {
        const { user, error } = await completePkceFromUrlCode(code)
        window.history.replaceState({}, "", "/auth/update-password")
        if (cancelled) return
        setIsReady(Boolean(user))
        setError(user ? null : error)
        setIsChecking(false)
        return
      }

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!cancelled) {
        setIsReady(Boolean(user))
        setIsChecking(false)
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) {
        setIsReady(true)
        setIsChecking(false)
      }
    })

    void prepareSession()

    return () => {
      cancelled = true
      subscription.unsubscribe()
    }
  }, [])

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상이어야 합니다`)
      setIsLoading(false)
      return
    }

    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      router.push("/dashboard")
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다")
    } finally {
      setIsLoading(false)
    }
  }

  if (isChecking) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>비밀번호 재설정</CardTitle>
          <CardDescription>인증 상태를 확인하는 중입니다...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (!isReady) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>재설정 링크가 필요합니다</CardTitle>
          <CardDescription>
            이메일로 받은 재설정 링크로 다시 접속해 주세요
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            링크가 만료되었거나 잘못되었습니다. 비밀번호 재설정을 다시
            요청해 주세요.
          </p>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Link
            href="/auth/forgot-password"
            className="text-sm underline underline-offset-4"
          >
            재설정 메일 다시 받기
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>비밀번호 재설정</CardTitle>
          <CardDescription>아래에 새 비밀번호를 입력하세요.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdatePassword} className="flex flex-col gap-6">
            <div className="grid gap-2">
              <Label htmlFor="password">새 비밀번호</Label>
              <Input
                id="password"
                type="password"
                placeholder="새 비밀번호"
                autoComplete="new-password"
                required
                minLength={MIN_PASSWORD_LENGTH}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "저장 중..." : "새 비밀번호 저장"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
