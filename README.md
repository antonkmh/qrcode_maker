# QR Maker

Next.js QR code generator with Supabase Auth, ready for Vercel.

## Stack

- Next.js App Router
- shadcn/ui + [Twitter theme from tweakcn](https://tweakcn.com/r/themes/twitter.json)
- Supabase Auth (email/password + email verification) + RLS-protected `qr_codes` history

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy env vars:

```bash
cp .env.example .env.local
```

Set:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (anon/publishable key only — never put the service role key in the app)
- optional: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

3. In the Supabase dashboard for project `imimklufstmkbpvzpgsg`:

- Authentication → Providers → Email
  - **Confirm email**: ON (required)
- Authentication → URL Configuration
  - Site URL: 로컬 개발 중에는 `http://localhost:3000`, 배포 후 메일 테스트는
    `https://qrcode-maker-antonkmh-5906.vercel.app` (실패/만료 링크가 여기로 감)
  - Redirect URLs — **로컬·Vercel 둘 다** 넣어야 함. 없으면 redirectTo가 무시되고 Site URL로 감:
    - `http://localhost:3000/**`
    - `http://localhost:3000/auth/callback`
    - `http://localhost:3000/auth/confirm`
    - `http://localhost:3000/auth/update-password`
    - `https://qrcode-maker-antonkmh-5906.vercel.app/**`
    - `https://qrcode-maker-antonkmh-5906.vercel.app/auth/callback`
    - `https://qrcode-maker-antonkmh-5906.vercel.app/auth/confirm`
    - `https://qrcode-maker-antonkmh-5906.vercel.app/auth/update-password`
- **중요 (로컬 vs Vercel):** Site URL이 Vercel이면, 만료/실패한 메일 링크는 Vercel로 떨어집니다.
  로컬에서 재설정 테스트할 때는 앱(`localhost:3000`)에서 메일을 보내고, Redirect URLs에
  `http://localhost:3000/**`가 있어야 합니다(이미 있으면 OK).
- Gmail 등이 링크를 미리 열면 토큰이 소진되어 `otp_expired`로 Site URL(Vercel)에 갑니다.
  커스텀 SMTP를 켜면 아래처럼 `token_hash` + `/auth/confirm` 버튼 확인 템플릿을 쓸 수 있습니다:

```html
<!-- Reset password (custom SMTP 필요) -->
<a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=recovery&next=/auth/update-password">
  Reset password
</a>

<!-- Confirm signup (custom SMTP 필요) -->
<a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=signup&next=/dashboard">
  Confirm email address
</a>
```

- Default Supabase SMTP only delivers to organization team emails. For real users, configure custom SMTP (Resend, etc.).

4. Run the app:

```bash
npm run dev
```

## Vercel deploy

1. Import this repo into Vercel.
2. Add the same `NEXT_PUBLIC_SUPABASE_*` environment variables.
3. Redeploy after updating Supabase redirect URLs to the production domain.

## Security notes

- Email verification is required before dashboard access (`email_confirmed_at` checked in proxy + page).
- Confirmation route only accepts allowlisted OTP types and uses `safeNextPath` against open redirects.
- Server auth uses `getUser()` (Auth server validation) and Supabase fetches are `cache: "no-store"` to prevent cross-user cache leaks.
- `qr_codes` has RLS + `FORCE ROW LEVEL SECURITY`; users can only CRUD their own rows.
- Only anon/publishable keys are exposed to the browser — never the service role key.
