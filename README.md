<div align="center">

# Armaan Punia — Portfolio

A single-page software engineering portfolio with four themes, one content file
and a real server-backed contact form.

[![CI](https://github.com/Armaan-94/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/Armaan-94/portfolio/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Armaan-94/portfolio/actions/workflows/codeql.yml/badge.svg)](https://github.com/Armaan-94/portfolio/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)

</div>

---

## Overview

A production single-page portfolio built with the Next.js App Router:
server-rendered content driven from a single content file, shown in a default
theme (`/`) and three alternates (`/manga`, `/weyland`, `/retro`). The design
decisions for the default theme are recorded in [DESIGN.md](DESIGN.md).

- **Live:** <https://portfolio-taupe-nu-93.vercel.app>
- **Contact:** the form sends real email through a serverless route (Resend).

## Features

- **Procedural hero object** — a 2D canvas that moves between a network graph,
  a torus, a particle field and a wireframe mesh, with a pause control, a still
  frame under reduced motion and a static SVG without JavaScript. No 3D library.
- **Schematic diagrams** — drawn in inline SVG for the featured projects and
  skill groups.
- **Coding activity** — a LeetCode heatmap built from a committed snapshot that
  a scheduled workflow refreshes.
- **Four themes** — the same content, four separate layouts and a switcher with
  a live preview.
- **Real contact form** — `POST /api/contact` validates server-side and sends
  via Resend, with a honeypot and graceful fallback when unconfigured.
- **Accessible** — `prefers-reduced-motion` support, self-hosted fonts, and a
  generated (not remote) OG image and favicon.

## Tech stack

| Area | Choice |
|---|---|
| Framework | **Next.js 16** (App Router) + **React 19** |
| Language | **TypeScript** (strict) |
| Styling | **Tailwind CSS v4** (CSS-based theme tokens) |
| Graphics and motion | Canvas 2D, inline SVG and CSS |
| Email | **Resend** (via a Next.js Route Handler) |
| Fonts / assets | **next/font** (Space Grotesk, Geist, IBM Plex Mono on `/`), **next/og** |
| Hosting | **Vercel** |

## Architecture

```mermaid
flowchart TD
  Content[("src/content.ts")] --> Page["app/page.tsx"]
  Content --> Alt["app/manga, weyland, retro"]
  Page --> Hero --> Object["HeroObject (canvas)"]
  Shapes["lib/heroShapes.ts"] --> Object
  Page --> Coding[CodingActivity] --> LC["lib/leetcode.ts"]
  Page --> Contact
  Contact -->|POST| API["app/api/contact/route.ts"]
  API --> Resend[(Resend)]
```

## Getting started

**Prerequisites:** Node `>=20` (see [`.nvmrc`](.nvmrc)) and npm.

```bash
npm install
npm run dev        # http://localhost:3000
```

### Scripts

| Script | Does |
|---|---|
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run format` | Prettier write (requires `npm i -D prettier`) |
| `npm run format:check` | Prettier check (requires `npm i -D prettier`) |

> Prettier config ships in the repo (`.prettierrc.json`), but Prettier isn't a
> dependency yet — install it with `npm i -D prettier` if you want to adopt
> auto-formatting. ESLint is the enforced gate today.

## Environment variables

The contact form needs these to actually send. Locally they live in
`.env.local` (git-ignored); in production add them in your host's dashboard.

| Variable | Required | Purpose |
|---|---|---|
| `RESEND_API_KEY` | Yes (to send) | Resend API key. Without it, the form returns a friendly "email me directly" message. |
| `CONTACT_TO_EMAIL` | No | Destination inbox. Defaults to the address in `src/content.ts`. |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | No | Redis REST store for the visit counter. `UPSTASH_REDIS_REST_URL` / `_TOKEN` also work. Without them the counter is hidden. |

```bash
# .env.local
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxx
CONTACT_TO_EMAIL=you@example.com
```

## Project structure

```
src/
  app/
    layout.tsx              # metadata, OG/SEO, viewport
    page.tsx                # default theme: section assembly
    globals.css             # shared tokens and base styles
    icon.tsx                # generated "AP" favicon
    opengraph-image.tsx     # generated 1200x630 social image
    api/contact/route.ts    # server-side contact form (Resend)
  components/                # default theme: Nav, Hero, Projects, Contact, …
  themes/                    # theme registry, shared shell, one folder each
  lib/                       # LeetCode data, hero geometry, hooks
  content.ts                # ALL editable content (single source of truth)
public/                      # resume PDF, portrait, static assets
```

## Editing content

Profile text, experience, projects, skills and links live in one file:
**`src/content.ts`**. Section headings, and the default theme's hero headline
and value line, are written in the components.

## Deployment (Vercel)

1. Import the repo at [vercel.com/new](https://vercel.com/new) — Next.js is
   auto-detected.
2. Add the environment variables above (Settings → Environment Variables).
3. Deploy. Every push to `main` then auto-deploys.

CLI alternative: `npm i -g vercel && vercel --prod`.

## Accessibility & performance

- Semantic landmarks, ordered headings, labelled controls, visible focus rings.
- `prefers-reduced-motion` stills the hero object and UI motion.
- The hero's render loop stops off-screen, and its pixel ratio is capped at 2.
- Self-hosted fonts, generated images, minimal client JS.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). In short: `npm run lint && npm run
typecheck && npm run build` must pass; content goes in `src/content.ts`;
Conventional Commits.

## Roadmap

- [ ] Add real screenshots + a demo GIF (`docs/media/`).
- [ ] Wire live LeetCode/GitHub stats into the activity section.
- [ ] Optional: custom Resend domain for a branded sender address.
- [ ] Playwright smoke test + Lighthouse CI budget in the pipeline.

## License

[MIT](LICENSE) © 2026 Armaan Punia.

## Acknowledgements

Built with [Next.js](https://nextjs.org),
[Tailwind CSS](https://tailwindcss.com), and [Resend](https://resend.com).
