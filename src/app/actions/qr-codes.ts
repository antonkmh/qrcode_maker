"use server"

import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"

const MAX_CONTENT_LENGTH = 2048
const MAX_LABEL_LENGTH = 120

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string }

async function requireUser() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    return { supabase, user: null }
  }

  return { supabase, user }
}

export async function saveQrCode(input: {
  content: string
  label?: string
}): Promise<ActionResult> {
  const content = input.content.trim()
  const label = input.label?.trim() || null

  if (!content) {
    return { ok: false, error: "내용을 입력해 주세요" }
  }

  if (content.length > MAX_CONTENT_LENGTH) {
    return {
      ok: false,
      error: `내용은 최대 ${MAX_CONTENT_LENGTH}자까지 입력할 수 있습니다`,
    }
  }

  if (label && label.length > MAX_LABEL_LENGTH) {
    return {
      ok: false,
      error: `이름은 최대 ${MAX_LABEL_LENGTH}자까지 입력할 수 있습니다`,
    }
  }

  const { supabase, user } = await requireUser()
  if (!user) {
    return { ok: false, error: "로그인이 필요합니다" }
  }

  const { error } = await supabase.from("qr_codes").insert({
    user_id: user.id,
    content,
    label,
  })

  if (error) {
    return { ok: false, error: error.message }
  }

  revalidatePath("/dashboard", "page")
  return { ok: true }
}

export async function deleteQrCode(id: string): Promise<ActionResult> {
  if (!id) {
    return { ok: false, error: "QR 코드 ID가 없습니다" }
  }

  const { supabase, user } = await requireUser()
  if (!user) {
    return { ok: false, error: "로그인이 필요합니다" }
  }

  const { error, count } = await supabase
    .from("qr_codes")
    .delete({ count: "exact" })
    .eq("id", id)
    .eq("user_id", user.id)

  if (error) {
    return { ok: false, error: error.message }
  }

  if (count === 0) {
    return { ok: false, error: "삭제할 기록을 찾을 수 없습니다" }
  }

  revalidatePath("/dashboard", "page")
  return { ok: true }
}
