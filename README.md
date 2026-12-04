# QR Maker

Next.js QR code generator with Supabase Auth, ready for Vercel.

## Stack

- Next.js App Router
- shadcn/ui + [Twitter theme from tweakcn](https://tweakcn.com/r/themes/twitter.json)
- Supabase Auth (email/password) + RLS-protected `qr_codes` history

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
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (publishable key only — never put the service role key in the app)

3. In the Supabase dashboard for project `imimklufstmkbpvzpgsg`:

- Authentication → URL Configuration
  - Site URL: `http://localhost:3000` (and your Vercel URL in production)
  - Redirect URLs:
    - `http://localhost:3000/auth/confirm`
    - `http://localhost:3000/auth/update-password`
    - `https://YOUR_VERCEL_DOMAIN/auth/confirm`
    - `https://YOUR_VERCEL_DOMAIN/auth/update-password`
- Configure the confirm-email and reset-password email templates to use the PKCE/`token_hash` links documented by Supabase.

4. Run the app:

```bash
npm run dev
```

## Vercel deploy

1. Import this repo into Vercel.
2. Add the same two `NEXT_PUBLIC_SUPABASE_*` environment variables.
3. Redeploy after updating Supabase redirect URLs to the production domain.

## Security notes

- Server auth checks use `supabase.auth.getClaims()` (JWT verification), not raw cookie session trust.
- `qr_codes` has RLS + `FORCE ROW LEVEL SECURITY`; users can only CRUD their own rows.
- Only the publishable anon key is exposed to the browser.
- Open-redirect protection uses `safeNextPath` for `?next=` and email confirmation redirects.
