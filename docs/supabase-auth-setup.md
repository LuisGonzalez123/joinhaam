# Supabase auth setup (your checklist)

The website uses the **same Supabase Auth project as the mobile app** (email + password + OTP). Google / Apple / phone are deferred, same as mobile v1.

## 1. Env file (local)

Copy `.env.example` → `.env.local` and set:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://ypexaytfvdgvoqnzncan.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<Project Settings → API → anon public>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Restart `npm run dev` after changing env.

For phone testing on LAN, also set:

```bash
NEXT_PUBLIC_SITE_URL=http://192.168.1.211:3000
```

## 2. Supabase dashboard (required)

Open [Supabase Auth URL config](https://supabase.com/dashboard/project/ypexaytfvdgvoqnzncan/auth/url-configuration):

1. **Site URL** — for web local: `http://localhost:3000` (or your production URL when you deploy).
2. **Redirect URLs** — add all of these:
   - `http://localhost:3000/auth/callback`
   - `http://127.0.0.1:3000/auth/callback`
   - `http://192.168.1.211:3000/auth/callback` (phone on Wi‑Fi)
   - `com.example.haam://login-callback/` (keep for mobile)
   - Your production callback, e.g. `https://joinhaam.com/auth/callback`

## 3. Email confirmation / OTP

Authentication → Providers → Email:

- Keep **Confirm email** enabled if you want the OTP step (matches mobile).
- Authentication → Email Templates → **Confirm signup** must include `{{ .Token }}` so users get a 6-digit code (not only a magic link).

## 4. What already works in the website

| Route | Purpose |
|-------|---------|
| `/signup` | create account |
| `/verify` | enter OTP |
| `/login` | email + password |
| `/forgot-password` | reset email |
| `/reset-password` | set new password after email link |
| `/auth/callback` | exchanges email link code for session |

Sidebar / mobile **continue with email** and **log in** open these routes. Profile menu shows email + **log out** when signed in.

## 5. Production

- Add production env vars in Vercel/hosting.
- Add production redirect URL in Supabase.
- Never put the **service role** key in the browser — only the anon key.
