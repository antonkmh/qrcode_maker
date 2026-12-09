import { ConfirmClient } from "./confirm-client"

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{
    token_hash?: string
    type?: string
    next?: string
  }>
}) {
  const params = await searchParams

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <ConfirmClient
          tokenHash={params.token_hash ?? null}
          type={params.type ?? null}
          next={params.next ?? null}
        />
      </div>
    </div>
  )
}
