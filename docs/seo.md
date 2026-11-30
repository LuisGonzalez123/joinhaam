# SEO

## URLs (keep stable)

| Path | Page |
|------|------|
| `/` | Home |
| `/privacy` | Privacy Policy |
| `/terms` | Terms of Use |

Legacy GitHub Pages used trailing slashes (`/privacy/`). Next serves both; canonicals omit the trailing slash.

## Implementation

- Root metadata + Open Graph / Twitter defaults: `src/app/layout.tsx`
- Per-route `metadata` + `alternates.canonical` on each page
- `src/app/sitemap.ts` → `/sitemap.xml`
- `src/app/robots.ts` → `/robots.txt`
- `metadataBase`: `https://joinhaam.com` (`src/lib/site.ts`) — update if the public origin differs before launch

## Content rules

- Port legal copy from `legacy-static/` — do not invent new privacy/terms text
- Prefer honest, crawlable HTML from the App Router (RSC)
- Add OG images later when brand assets are ready (`openGraph.images`)

## Product pages (later)

When House/Senate/SCOTUS/etc. ship, give each public surface its own title/description/canonical and extend the sitemap. Honor empty/null API states in visible copy (no fake civic stats for SEO).
