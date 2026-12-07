import type { Metadata } from "next"
import { Open_Sans } from "next/font/google"

import { AuthEventHandler } from "@/components/auth-event-handler"

import "./globals.css"

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
})

export const metadata: Metadata = {
  title: "QR Maker",
  description: "Supabase 인증이 적용된 보안 QR 코드 생성기",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${openSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <AuthEventHandler />
        {children}
      </body>
    </html>
  )
}
