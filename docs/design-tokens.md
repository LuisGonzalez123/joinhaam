# Design tokens

CSS variables live in `src/app/globals.css`. Align with the HAAM Flutter light palette; web layout is web-native (no liquid glass / floating nav pill).

## Core light

| Token | CSS variable | Value |
|-------|--------------|-------|
| Page background | `--color-page` | `#FFFFFF` |
| Soft page wash | `--color-page-soft` | `#FAF9FB` |
| Text primary | `--color-text` | `#1D1B20` |
| Text secondary | `--color-text-secondary` | `#49454F` |
| Text muted | `--color-text-muted` | `#666666` |
| Border subtle | `--color-border` | `#EFEFEF` |
| Wordmark pink | `--color-wordmark` | `#FB5FB3` |
| Brand teal (links/accents) | `--color-brand-teal` | `#5AB8A6` |

## Party accents (product screens)

| Token | CSS variable | Value |
|-------|--------------|-------|
| Democrat | `--color-democrat` | `#5D95FF` |
| Republican | `--color-republican` | `#E53935` |
| Republican soft | `--color-republican-soft` | `#FF6A6A` |

## Dark

| Token | CSS variable | Value |
|-------|--------------|-------|
| Dark page | `--color-dark-page` | `#121212` |

Dark mode is not the default for JoinHaam v1 shell.

## Typography

| Role | CSS | Notes |
|------|-----|-------|
| Wordmark / display | `--font-display` → `--font-wordmark` | Nunito until AG Book Rounded |
| Body / UI | `--font-sans` → `--font-body` | Source Sans 3 |

## Do not

- Clone Flutter chrome 1:1
- Default to purple/indigo AI gradients or Inter-as-identity
- Treat teal as the marketing wordmark color
