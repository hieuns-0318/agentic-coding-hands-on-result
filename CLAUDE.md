# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A website showing awards for top members of company Sun\* at the end of the year and let members send "kudo" (something like a post) to other members.

## Architecture

Next.js App Router + Supabase Auth (`@supabase/ssr`) starter kit. React 19, Tailwind CSS 3, shadcn/ui. Import alias `@/*` maps to the repo root.
i18n via next-intl v4 in cookie mode (no URL prefix); locales `vi` (default) + `en` stored in `NEXT_LOCALE` cookie. Config at `lib/i18n/config.ts`; messages in `messages/{vi,en}.json`.

## General Rules

- Commit message language: English
- Branch naming: feature/SAA-feature-name
- All code must have unit tests
- Follow the project's coding conventions
- Build UI match Figma/momorph design exactly, do not provide substitution if you cannot build or download UI part(s), ask me for action instead.

## Project Structure

- frontend-app/: React application
- backend-bff/: BFF layer
- backend-service-a/: Domain service A
- backend-service-b/: Domain service B

## Commands

Package manager: **yarn**. Dev server runs on http://localhost:3000.

```bash
yarn dev      # start dev server (Next.js)
yarn build    # production build
yarn start    # serve production build
yarn lint     # eslint (next/core-web-vitals + next/typescript)
```

Test runner: **Vitest** — `yarn test` (run once) / `yarn test:watch`. Type checking happens via `yarn build` (tsconfig has `noEmit`).

To add UI components, use the shadcn/ui CLI (style: `new-york`, base color `neutral`, RSC enabled). Components land in `components/ui/`.

## Environment

Defined environment variables are placed in `.env.local`. When adding new env variable, add them in `.env.example` too with dummy values.

These env variable in `.env.local` are pre-configured, do not change them.

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

`lib/utils.ts` exports `hasEnvVars`, a guard used to skip auth logic gracefully when env vars are missing. The app renders setup-tutorial steps instead of failing when unset.

### Three Supabase clients — pick by execution context

This is the core pattern. Each runtime gets its own client factory; never share an instance globally (Fluid compute requires a fresh client per request/function):

- `lib/supabase/client.ts` — `createBrowserClient`, for Client Components.
- `lib/supabase/server.ts` — `createServerClient` wired to `next/headers` cookies, for Server Components, Route Handlers, Server Actions. `setAll` swallows errors thrown from Server Components (session refresh is handled by the proxy instead).
- `lib/supabase/proxy.ts` — `updateSession()`, runs in the edge proxy to refresh the session cookie on every request.

### Session refresh via `proxy.ts` (not `middleware.ts`)

The Next.js middleware entrypoint is **`proxy.ts`** at the root (exports a `proxy` function + `config.matcher`), delegating to `lib/supabase/proxy.ts`. Two rules in `updateSession` are easy to break and hard to debug:

1. Do not insert code between `createServerClient(...)` and `supabase.auth.getClaims()` — doing so can randomly log users out.
2. Return the `supabaseResponse` object unmodified (or carefully copy its cookies onto any new response) — otherwise browser/server cookies desync and sessions terminate early.

Access control is handled by `lib/access-control.ts` (`resolveAccess`) and enforced in the proxy. Two phases: **prelaunch** (`now < NEXT_PUBLIC_EVENT_DATE`) — only `/` is reachable, all other paths 302 → `/`; **launched** — `/login` and `/auth/*` are public, every other path (including `/`) requires authentication → 302 `/login`.

Auth checks read `supabase.auth.getClaims()` (JWT claims), not `getUser()`.

### Routes

- `/` — server `PhaseRouter` (Suspense-wrapped): prelaunch → renders `<PrelaunchCountdown>` only (homepage never in payload); launched → renders `<Homepage>` (proxy guarantees auth). Homepage hero countdown driven by `NEXT_PUBLIC_HOMEPAGE_EVENT_DATE`.
- `/login` — Google OAuth sign-in (Supabase `signInWithOAuth`); `app/login/page.tsx`.
- `app/auth/callback/route.ts` — Route Handler exchanging the OAuth code (`exchangeCodeForSession`), provisioning the user's `public.members` row via `ensureCurrentMember()` (idempotent RPC; fatal on failure → `/auth/error`), then redirects to `/`.
- `app/auth/error/page.tsx` — auth error surface.
- `app/protected/` — auth-gated area; pages call the server client and `redirect("/login")` if no claims.
- `components/` — feature components at top level (theme switcher); `components/ui/` are shadcn primitives; `components/tutorial/` are the starter's onboarding steps (removable).

`next.config.ts` enables `cacheComponents: true` (Next.js Cache Components / `use cache`).

## Project conventions

This repo is configured with a Takumi agent workflow. `.claude/rules/*.md` define mandatory orchestration, development, and documentation protocols (plans go in `plans/`, docs in `docs/`, kebab-case filenames, files under ~200 lines). Consult them before non-trivial work.
