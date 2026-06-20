# Pulse

Pulse is a Next.js + InsForge app that helps creators grow their LinkedIn audience on autopilot — generate content ideas with AI, draft posts in your voice, queue them up, and let the scheduler publish each one at the optimal time.

## Live Deployment
- **Website**: [https://7e7enep6.insforge.site](https://7e7enep6.insforge.site)
- **Backend Service**: Powered by InsForge Cloud

## Getting Started

```bash
pnpm install
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Required environment variables

Copy `.env.example` to `.env.local` and fill in:

- `NEXT_PUBLIC_INSFORGE_URL` — your InsForge backend URL
- `INSFORGE_ANON_KEY` — InsForge anon key for the project
- `NEXT_PUBLIC_APP_URL` — base URL of this app (used as the LinkedIn OAuth redirect)
- `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET` — credentials for your LinkedIn developer app

## Database migrations

```bash
npx @insforge/cli db migrations up --all
```

## Project layout

- `app/` — Next.js App Router pages and components
- `lib/` — server-only data helpers and shared types
- `migrations/` — InsForge SQL migrations
- `insforge/functions/` — Deno edge functions
