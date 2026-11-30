# Architecture notes

## Clients vs API

- **JoinHaam** (this repo): Next.js App Router web client
- **HAAM**: Flutter iOS client
- **HeyHaam**: Django API at `https://heyhaam.com/api/v1/`

Both clients consume HeyHaam. Do not invent a second civic API. Do not hardcode the VPS IP.

## Data & auth (upcoming)

1. Server-side fetches / Route Handlers / BFF → HeyHaam (do not assume browser CORS)
2. Supabase Auth on JoinHaam only; pass access JWT to HeyHaam
3. Env: `HEYHAAM_API_BASE=https://heyhaam.com/api/v1` (prefer server-only)

## Migration

| Branch | Role |
|--------|------|
| `main` | Live static GitHub Pages site (unchanged until cutover) |
| `next-app` | Next.js app development |

Static Pages source is archived on this branch under `legacy-static/`. Do not delete it until VPS cutover is planned. Production target after merge: VPS (not GitHub Pages).
