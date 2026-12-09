"use client"

import Link from "next/link"
import { useState } from "react"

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
import { isEmailVerified } from "@/lib/auth"
import { safeNextPath } from "@/lib/safe-next-path"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"

function mapLoginError(message: string) {
  const lower = message.toLowerCase()
  if (
    lower.includes("email not confirmed") ||
    lower.includes("not confirmed")
  ) {
    return "이메일 인증이 완료되지 않았습니다. 메일함의 인증 링크를 확인해 주세요."
  }
  if (lower.includes("invalid login credentials")) {
    return "이메일 또는 비밀번호가 올바르지 않습니다."
  }
  return message
}

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      })
      if (error) throw error

      if (!isEmailVerified(data.user)) {
        // Keep cookies so a pending email-confirm PKCE verifier is not wiped.
        window.location.assign("/auth/verify-email")
        return
      }

      const next = new URLSearchParams(window.location.search).get("next")
      window.location.assign(safeNextPath(next, "/dashboard"))
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "오류가 발생했습니다"
      setError(mapLoginError(message))
      setIsLoading(false)
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>로그인</CardTitle>
          <CardDescription>
            이메일 인증이 완료된 계정으로 로그인하세요
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="flex flex-col gap-6">
            <div className="grid gap-2">
              <Label htmlFor="email">이메일</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">비밀번호</Label>
                <Link
                  href="/auth/forgot-password"
                  className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                >
                  비밀번호를 잊으셨나요?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "로그인 중..." : "로그인"}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              계정이 없으신가요?{" "}
              <Link href="/auth/sign-up" className="underline underline-offset-4">
                회원가입
              </Link>
            </p>
            <p className="text-center text-sm text-muted-foreground">
              인증 메일을 못 받으셨나요?{" "}
              <Link
                href="/auth/verify-email"
                className="underline underline-offset-4"
              >
                다시 보내기
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
