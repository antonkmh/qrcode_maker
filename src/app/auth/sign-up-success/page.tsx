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
            <CardTitle>이메일을 확인해 주세요</CardTitle>
            <CardDescription>가입을 완료하려면 인증이 필요합니다</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <p className="text-sm text-muted-foreground">
              입력하신 주소로 인증 메일을 보냈습니다. 가입할 때 쓰던 같은
              브라우저에서 메일 링크를 열어 인증을 완료해 주세요. 메일이 오지
              않으면 스팸함을 확인하거나 아래에서 다시 요청할 수 있습니다.
            </p>
            <ResendConfirmationForm />
            <Link
              href="/auth/login"
              className={cn(buttonVariants({ className: "w-full" }))}
            >
              로그인으로 이동
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
