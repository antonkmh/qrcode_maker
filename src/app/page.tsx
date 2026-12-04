import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/server"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"
export const revalidate = 0

export default async function HomePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const isSignedIn = Boolean(user)

  return (
    <div className="relative min-h-svh overflow-hidden bg-[radial-gradient(circle_at_20%_20%,_oklch(0.9_0.05_245),_transparent_40%),radial-gradient(circle_at_80%_0%,_oklch(0.93_0.04_200),_transparent_35%),linear-gradient(160deg,_oklch(1_0_0),_oklch(0.96_0.02_230))]">
      <div className="pointer-events-none absolute inset-x-0 top-24 mx-auto h-64 max-w-3xl rounded-full bg-primary/10 blur-3xl" />
      <main className="relative mx-auto flex min-h-svh w-full max-w-5xl flex-col justify-center px-6 py-16">
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-primary">
          QR Maker
        </p>
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-foreground sm:text-6xl">
          링크와 텍스트로 깔끔한 QR 코드를 만드세요.
        </h1>
        <p className="mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
          로그인하면 QR 코드를 만들고 다운로드하며, 나만의 기록으로 안전하게
          보관할 수 있습니다. 세션은 쿠키 기반으로 보호됩니다.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {isSignedIn ? (
            <Link
              href="/dashboard"
              className={cn(buttonVariants({ size: "lg" }))}
            >
              대시보드 열기
            </Link>
          ) : (
            <>
              <Link
                href="/auth/sign-up"
                className={cn(buttonVariants({ size: "lg" }))}
              >
                회원가입
              </Link>
              <Link
                href="/auth/login"
                className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
              >
                로그인
              </Link>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
