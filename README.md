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
  - Site URL: `http://localhost:3000` (and your Vercel URL in production)
  - Redirect URLs (필수):
    - `http://localhost:3000/auth/callback`
    - `http://localhost:3000/auth/confirm`
    - `http://localhost:3000/auth/update-password`
    - `https://YOUR_VERCEL_DOMAIN/auth/callback`
    - `https://YOUR_VERCEL_DOMAIN/auth/confirm`
    - `https://YOUR_VERCEL_DOMAIN/auth/update-password`
- Reset password 템플릿 권장 링크:

```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/auth/update-password">
  Reset password
</a>
```

- Confirm signup 템플릿 예시:

```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup&next=/dashboard">
  Confirm email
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
