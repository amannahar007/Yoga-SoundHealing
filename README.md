# Ojaswani Yoga & Soundhealing

Official production web application for **Ojaswani Yoga & Soundhealing** (Rajkot).

## Features
- Branded pages built strictly from `content/site.ts` and client-provided logo assets: `/`, `/about`, `/classes`, `/classes/[id]`, `/pricing`, `/faq`, `/contact`, `/join`, `/privacy`, `/terms`, custom 404, and private `/admin`.
- Fail-closed `prebuild` gate (`scripts/check-content.ts`) that prevents building for production while required fields in `content/site.ts` remain empty, with `ALLOW_PENDING_CONTENT=1` available solely for staging previews.
- Member signup (`/join`) validated identically on client and server with Zod (`src/lib/validation/signup.ts`), supporting self and parent/child registration, mandatory safety acknowledgement, Cloudflare Turnstile protection, SHA-256 hashed per-IP and per-email rate limiting, and non-enumerating responses.
- Supabase PostgreSQL (`public.members` in Mumbai region) with strict RLS, optional email magic-link verification via custom SMTP (`/auth/callback`), and a private Admin CRM dashboard (`/admin`) with live Supabase Realtime updates, class/status filters, inline lead status and notes editing, WhatsApp quick-reply links, and `.xlsx` download via ExcelJS.
- Asynchronous background Google Sheets sync (`src/lib/sheets/sync.ts` via Next.js `after()` + `/api/cron/sync-sheets` every 5 minutes) keeping columns `A` through `O` synchronized on signup, verification, and CRM status/notes edits.
- Consent-gated optional GA4 and Meta Pixel analytics (`src/components/CookieConsentBanner.tsx` and `src/components/AnalyticsScripts.tsx`) that load third-party scripts only after visitor acceptance.
- PII-scrubbed logging (`src/lib/logger.ts`), Sentry scrubbing (`src/instrumentation.ts`), daily encrypted Postgres export workflow (`.github/workflows/daily-backup.yml`), k6 staging load-test scripts (`load-tests/`), and launch gate (`npm run launch-check`).

## Quick Start
1. Copy `.env.example` to `.env.local` and supply your staging or production values.
2. Apply SQL migrations in `supabase/migrations/` inside your Supabase SQL Editor and add your admin email to `public.admin_allowlist`.
3. Complete all empty client fields in `content/site.ts`.
4. Run verification:
   ```powershell
   npm run typecheck
   npm run lint
   npm test
   npm run prebuild
   npm run build
   ```
5. See `OPERATIONS.md` for full Supabase, Custom SMTP (SPF/DKIM/DMARC), Google Sheets service account, Vercel Pro domain setup, and testing instructions.
