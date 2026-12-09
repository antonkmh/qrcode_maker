import { redirect } from "next/navigation"

import { LogoutButton } from "@/components/logout-button"
import { QrGenerator } from "@/components/qr-generator"
import { isEmailVerified } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

export const dynamic = "force-dynamic"
export const revalidate = 0

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login?next=/dashboard")
  }

  if (!isEmailVerified(user)) {
    // Keep the session (and PKCE verifier) so the confirm email still works.
    redirect("/auth/verify-email")
  }

  const { data: codes, error: codesError } = await supabase
    .from("qr_codes")
    .select("id, content, label, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50)

  if (codesError) {
    console.error("qr_codes select failed", codesError.message)
  }

  return (
    <div className="min-h-svh bg-[radial-gradient(circle_at_top,_oklch(0.94_0.03_245),_transparent_55%),linear-gradient(180deg,_oklch(1_0_0),_oklch(0.97_0.01_230))]">
      <header className="border-b border-border/70 bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="text-lg font-semibold tracking-tight">QR Maker</p>
            <p className="text-sm text-muted-foreground">
              {user.email} 님으로 로그인됨
            </p>
          </div>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-6 py-8">
        <QrGenerator key={user.id} initialCodes={codes ?? []} />
      </main>
    </div>
  )
}
