# JoinHaam

Next.js (App Router) web client for **JoinHaam**. Civic data comes from the **HeyHaam** Django API (`https://heyhaam.com/api/v1/`). The iOS app is **HAAM** / **haam**.

## Status

- Active development branch: `next-app`
- `main` still serves the static GitHub Pages site until cutover
- Previous static files are preserved in `legacy-static/`
- Cutover plan: merge → deploy on VPS → retire GitHub Pages

## Requirements

- Node.js **20+** (22 recommended). This machine may need a newer Node than system `/usr/local` if it is still on Node 12.

```bash
# if you installed the local binary used during scaffold:
export PATH="$HOME/.local/node-v22.14.0-darwin-x64/bin:$PATH"
```

## Develop

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Routes (phase 1)

- `/` home
- `/privacy` privacy policy (ported from legacy)
- `/terms` terms of use (ported from legacy)

## Docs

- [docs/brand.md](docs/brand.md)
- [docs/design-tokens.md](docs/design-tokens.md)
- [docs/seo.md](docs/seo.md)
- [docs/architecture.md](docs/architecture.md)
