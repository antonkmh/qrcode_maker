import Link from "next/link"

import { ResendConfirmationForm } from "@/components/resend-confirmation-form"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Card>
          <CardHeader>
            <CardTitle>이메일 인증이 필요합니다</CardTitle>
            <CardDescription>
              인증이 완료되기 전에는 서비스를 이용할 수 없습니다
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <p className="text-sm text-muted-foreground">
              보안을 위해 이메일 소유 확인 후 로그인할 수 있습니다. 인증
              메일의 링크를 클릭해 주세요.
            </p>
            <ResendConfirmationForm />
            <Link
              href="/auth/login"
              className={cn(buttonVariants({ variant: "outline", className: "w-full" }))}
            >
              로그인으로 돌아가기
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
