"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { isAllowedEmailOtpType } from "@/lib/auth"
import { safeNextPath } from "@/lib/safe-next-path"
import { createClient } from "@/lib/supabase/client"

type ConfirmClientProps = {
  tokenHash: string | null
  type: string | null
  next: string | null
}

export function ConfirmClient({ tokenHash, type, next }: ConfirmClientProps) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const defaultNext =
    type === "recovery" ? "/auth/update-password" : "/dashboard"
  const destination = safeNextPath(next, defaultNext)

  const isValid =
    Boolean(tokenHash) &&
    (tokenHash?.length ?? 0) <= 512 &&
    isAllowedEmailOtpType(type)

  const title =
    type === "recovery" ? "비밀번호 재설정 확인" : "이메일 인증 확인"
  const description =
    type === "recovery"
      ? "아래 버튼을 눌러 비밀번호 재설정을 계속하세요."
      : "아래 버튼을 눌러 이메일 인증을 완료하세요."
  const buttonLabel =
    type === "recovery" ? "비밀번호 재설정 계속" : "이메일 인증 완료"

  const handleConfirm = async () => {
    if (!isValid || !tokenHash || !isAllowedEmailOtpType(type)) {
      setError("유효하지 않은 인증 링크입니다")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      // Only verify on explicit click so Gmail/link scanners cannot burn the OTP.
      const { error } = await supabase.auth.verifyOtp({
        type,
        token_hash: tokenHash,
      })
      if (error) throw error

      router.replace(destination)
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "인증에 실패했습니다")
      setIsLoading(false)
    }
  }

  if (!isValid) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>유효하지 않은 링크</CardTitle>
          <CardDescription>
            링크가 만료되었거나 잘못되었습니다. 메일을 다시 요청해 주세요.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Link
            href="/auth/forgot-password"
            className="text-sm underline underline-offset-4"
          >
            비밀번호 재설정 다시 받기
          </Link>
          <Link
            href="/auth/verify-email"
            className="text-sm underline underline-offset-4"
          >
            인증 메일 다시 받기
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          메일 미리보기/보안 스캐너가 링크를 먼저 열어 토큰이 소진되는 것을
          막기 위해, 버튼을 눌렀을 때만 인증합니다.
        </p>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button onClick={handleConfirm} disabled={isLoading} className="w-full">
          {isLoading ? "처리 중..." : buttonLabel}
        </Button>
      </CardContent>
    </Card>
  )
}
