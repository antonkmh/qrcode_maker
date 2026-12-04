"use client"

import QRCode from "qrcode"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState, useTransition } from "react"

import { deleteQrCode, saveQrCode } from "@/app/actions/qr-codes"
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

export type SavedQrCode = {
  id: string
  content: string
  label: string | null
  created_at: string
}

type QrGeneratorProps = {
  initialCodes: SavedQrCode[]
}

export function QrGenerator({ initialCodes }: QrGeneratorProps) {
  const router = useRouter()
  const [content, setContent] = useState("https://")
  const [label, setLabel] = useState("")
  const [dataUrl, setDataUrl] = useState<string | null>(null)
  const [generateError, setGenerateError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [actionMessage, setActionMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const previewContent = useMemo(() => content.trim(), [content])

  useEffect(() => {
    let cancelled = false

    async function renderQr() {
      if (!previewContent) {
        setDataUrl(null)
        setGenerateError(null)
        return
      }

      try {
        const url = await QRCode.toDataURL(previewContent, {
          width: 320,
          margin: 2,
          errorCorrectionLevel: "M",
          color: {
            dark: "#0f1419",
            light: "#ffffff",
          },
        })
        if (!cancelled) {
          setDataUrl(url)
          setGenerateError(null)
        }
      } catch {
        if (!cancelled) {
          setDataUrl(null)
          setGenerateError("이 내용으로는 QR 코드를 만들 수 없습니다.")
        }
      }
    }

    void renderQr()
    return () => {
      cancelled = true
    }
  }, [previewContent])

  const handleDownload = () => {
    if (!dataUrl) return
    const link = document.createElement("a")
    link.href = dataUrl
    link.download = `${(label || "qr-code").replace(/[^\w.-]+/g, "-")}.png`
    link.click()
  }

  const handleSave = () => {
    setActionError(null)
    setActionMessage(null)
    startTransition(async () => {
      const result = await saveQrCode({ content: previewContent, label })
      if (!result.ok) {
        setActionError(result.error)
        return
      }
      setActionMessage("기록에 저장했습니다.")
      router.refresh()
    })
  }

  const handleDelete = (id: string) => {
    setActionError(null)
    setActionMessage(null)
    startTransition(async () => {
      const result = await deleteQrCode(id)
      if (!result.ok) {
        setActionError(result.error)
        return
      }
      setActionMessage("삭제했습니다.")
      router.refresh()
    })
  }

  const handleLoad = (item: SavedQrCode) => {
    setContent(item.content)
    setLabel(item.label ?? "")
    setActionError(null)
    setActionMessage(null)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <Card>
        <CardHeader>
          <CardTitle>QR 코드 만들기</CardTitle>
          <CardDescription>
            URL이나 텍스트를 입력한 뒤 다운로드하거나 계정에 저장하세요.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="grid gap-2">
            <Label htmlFor="qr-content">내용</Label>
            <textarea
              id="qr-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={2048}
              rows={4}
              className="border-input bg-input/30 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-3xl border px-3 py-2 text-sm outline-none focus-visible:ring-[3px]"
              placeholder="https://example.com 또는 원하는 텍스트"
            />
            <p className="text-xs text-muted-foreground">
              {previewContent.length}/2048자
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="qr-label">이름 (선택)</Label>
            <Input
              id="qr-label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              maxLength={120}
              placeholder="랜딩 페이지"
            />
          </div>
          {generateError && (
            <p className="text-sm text-destructive">{generateError}</p>
          )}
          {actionError && <p className="text-sm text-destructive">{actionError}</p>}
          {actionMessage && (
            <p className="text-sm text-primary">{actionMessage}</p>
          )}
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              onClick={handleDownload}
              disabled={!dataUrl}
            >
              PNG 다운로드
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={handleSave}
              disabled={!previewContent || isPending}
            >
              {isPending ? "저장 중..." : "기록에 저장"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>미리보기</CardTitle>
            <CardDescription>입력하는 대로 바로 업데이트됩니다.</CardDescription>
          </CardHeader>
          <CardContent className="flex min-h-72 items-center justify-center">
            {dataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={dataUrl}
                alt="생성된 QR 코드 미리보기"
                className="size-64 rounded-2xl border border-border bg-white p-3"
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                내용을 입력하면 QR 코드가 생성됩니다.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>내 기록</CardTitle>
            <CardDescription>
              본인만 볼 수 있습니다. Row Level Security로 보호됩니다.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {initialCodes.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                아직 저장된 QR 코드가 없습니다.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {initialCodes.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-2 rounded-2xl border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {item.label || "제목 없음"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.content}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleLoad(item)}
                      >
                        불러오기
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={isPending}
                        onClick={() => handleDelete(item.id)}
                      >
                        삭제
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
