import { CallbackClient } from "./callback-client"

export default async function AuthCallbackPage({
  searchParams,
}: {
  searchParams: Promise<{
    code?: string
    next?: string
    error?: string
    error_description?: string
  }>
}) {
  const params = await searchParams

  return (
    <CallbackClient
      code={params.code ?? null}
      next={params.next ?? null}
      errorDescription={
        params.error_description ?? params.error ?? null
      }
    />
  )
}
