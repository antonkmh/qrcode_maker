import Link from "next/link"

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
            <CardTitle>계정이 생성되었습니다</CardTitle>
            <CardDescription>바로 로그인할 수 있습니다</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              계정이 준비되었습니다. 이 프로젝트에서는 이메일 확인이 자동으로
              처리되므로 바로 로그인하세요.
            </p>
            <Link
              href="/auth/login"
              className={cn(buttonVariants({ className: "w-full" }))}
            >
              로그인하러 가기
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
