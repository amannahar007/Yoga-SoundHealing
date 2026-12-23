# Ojaswani Yoga & Soundhealing

Official full-stack storefront, booking/enquiry platform, and studio dashboard for **Ojaswani Yoga & Soundhealing** (Rajkot, Gujarat, India).

## Features
- **Information Architecture & Catalogue (`content/founder.ts`, `services.ts`, `courses.ts`, `shop.ts`, `site.ts`):**
  - Founder-led Home (`/`), full founder story (`/about`), grouped Services (`/services`, `/services/[category]`, `/services/[category]/[slug]`), Courses & Teacher Training (`/courses`, `/courses/[slug]`), Shop (`/shop`, `/shop/[category]`, `/shop/[category]/[slug]`), Pricing (`/pricing`), FAQ (`/faq`), Contact (`/contact`), Registration (`/join`), and legal policies (`/privacy`, `/terms`, `/shipping-returns`, `/refund-policy`).
  - Legacy `/classes` permanently redirects (`308`) to `/services`, while `/classes/[id]` and disabled items such as unconfirmed `zumba` / `zumba-classes` stay `404` and excluded from `sitemap.xml`.
- **Fail-Closed Production Content Gate (`scripts/check-content.ts`):**
  - `npm run prebuild` blocks production builds while required client fields remain empty, and enforces e-commerce seller/grievance/refund policy compliance when `NEXT_PUBLIC_PAYMENTS_ENABLED=1`.
  - Staging preview builds may pass with `ALLOW_PENDING_CONTENT=1`.
- **Persistent Supabase Auth & Customer Accounts (`/login`, `/signup`, `/account`):**
  - Server-side session token refresh in `src/middleware.ts`, `400`-day persistent cookies (`src/lib/supabase/cookies.ts`), Email 6-digit OTP (+ fallback magic link), optional SMS OTP (`NEXT_PUBLIC_PHONE_LOGIN_ENABLED`), permanent `public.profiles` linked to `members` & `enquiries`, plus `/account/orders` and `/account/downloads`.
- **Bookings, Lead Capture & Enquiries (`/join`, `/api/enquiries`):**
  - Client/server Zod validation (`src/lib/validation/signup.ts`, `enquiry.ts`), self and parent/child registration with health waiver & consent, Cloudflare Turnstile, SHA-256 Postgres/Upstash rate limiting, WhatsApp prefilled CTAs (`src/lib/whatsapp.ts`), and non-blocking background Google Sheets sync.
- **Razorpay Online Checkout & Private Digital Delivery (`NEXT_PUBLIC_PAYMENTS_ENABLED=1`):**
  - Server-side INR total computation (`src/lib/payments/razorpay.ts`), Razorpay Orders REST API + timing-safe HMAC verification (`/api/payments/create-order`, `/verify`, idempotent `/webhook`), and signed URLs from the private `digital-products` Supabase Storage bucket.
- **Verified Reviews & Multi-Tab Admin CRM (`/admin`):**
  - Only paid buyers (products) or admin-marked `enrolled` / `attended` participants (courses/services) can submit pending reviews, moderated in `/admin` (`Leads`, `Enquiries`, `Orders`, `Reviews`, `Customers`) with Realtime updates and multi-sheet `.xlsx` ExcelJS export.
- **Consent-Gated Analytics, Sentry, Backups & SEO:**
  - Zero analytics scripts load before cookie acceptance; `LocalBusiness`, `Person`, `Course`, `Product`, `FAQPage`, and conditional `AggregateRating` JSON-LD; `npm run launch-check` and `npx tsx scripts/run-lighthouse.ts`.

## Quick Start
1. Copy `.env.example` to `.env.local` and configure your Staging or Production values.
2. Run SQL migrations `supabase/migrations/0001` through `0009` in sequence in Supabase SQL Editor and add owner email(s) to `public.admin_allowlist`.
3. Fill remaining empty fields in `content/` (`site.ts`, `services.ts`, `courses.ts`, `shop.ts`).
4. Run verification:
   ```powershell
   npm run typecheck
   npm run lint
   npm test
   npm run prebuild
   npm run build
   ```
5. Review `OPERATIONS.md`, `CONTENT_GUIDE.md`, `CLIENT_HANDOFF.md`, and `LAUNCH_CHECKLIST.md` before go-live.

## Cloudflare Workers Deployment (`yoga`)
The production site deploys to Cloudflare Workers via OpenNext (`wrangler.jsonc` `"name": "yoga"`, target URL `https://yoga.ojaswani.workers.dev` once the account `workers.dev` subdomain is set to `ojaswani`).
- **Build-time public vars:** Set `NEXT_PUBLIC_SITE_URL=https://yoga.ojaswani.workers.dev`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in `.env.production` (untracked), CI env, or your shell before running `npm run cf:build`.
- **Runtime secrets:** Upload all required server keys with `npx wrangler secret bulk <secrets.json>` or `npx wrangler secret put <KEY>` (never commit secret values).
- **Build & deploy:**
  ```powershell
  $env:ALLOW_PENDING_CONTENT="1"
  $env:NEXT_PUBLIC_SITE_URL="https://yoga.ojaswani.workers.dev"
  npm run cf:build
  $env:OPEN_NEXT_DEPLOY="true"
  npx wrangler deploy
  ```
