# Production Operations and Handover Guide

## 1. Complete Client Content (`content/site.ts`)
Populate every remaining empty field in `content/site.ts`:
- `domain.siteUrl` and `domain.canonicalHost`
- `brand.goldAccentHex` (sample directly from the client's Instagram post image)
- `contact` (`addressLine`, `postalCode`, `googleMapsUrl` — phone/WhatsApp/email are already populated)
- `about` (`story`, `approach`) and `instructor` (`name`, `role`, `qualifications`, `bio`)
- `classes` (`duration`, `priceInr`, `schedule` for active offerings; keep `zumba.enabled` false until Zumba licence confirmation)
- `legal` (`entityName`, `grievanceContactName`, `effectiveDate`, `retentionPeriod`, optional `cancellationAndRefundPolicy`)

Run `npm run prebuild` to confirm zero missing fields for production.

### Staging / Preview Builds (`ALLOW_PENDING_CONTENT=1`)
While client copy is still being gathered, set `ALLOW_PENDING_CONTENT=1` in Vercel Preview/Staging environment variables so `prebuild` logs warnings instead of failing preview deployments:
```powershell
$env:ALLOW_PENDING_CONTENT="1"; npm run build
```
Never set `ALLOW_PENDING_CONTENT=1` in Production; production builds must stay fail-closed.

## 2. Supabase Setup (Mumbai `ap-south-1`, Paid Plan for Production)
Create two Supabase projects in the **Mumbai (`ap-south-1`)** region: one **Staging** project and one **Production** project (Pro/paid plan so it never auto-pauses).

In each project's SQL Editor, run the migrations in order:
1. `supabase/migrations/0001_init_members.sql`
2. `supabase/migrations/0002_rate_limits.sql`
3. `supabase/migrations/0003_lead_details_and_waiver.sql`
4. `supabase/migrations/0004_admin_crm_status_notes.sql`
5. `supabase/migrations/0005_auth_profiles_and_member_link.sql`
6. `supabase/migrations/0006_enquiries.sql`
7. `supabase/migrations/0007_orders_payments_digital_delivery.sql`
8. `supabase/migrations/0008_reviews.sql`
9. `supabase/migrations/0009_admin_crm_policies.sql`

### Private Digital Product Delivery Bucket
When enabling online digital product purchases (`kind: "digital"` + `buyEnabled: true`), create a private Storage bucket named `digital-products` (**Public = OFF**) in Supabase Dashboard -> Storage and upload files at paths matching `shopProducts[].digitalStoragePath`. Signed URLs are generated server-side for 60 seconds via `/api/account/downloads/[orderItemId]` only for paid orders.

### Persistent Auth & OTP Settings in Supabase Dashboard
Keep users logged in cleanly across hours and browser restarts:
1. **Authentication -> Sessions:**
   - Keep **Time-box user sessions** **OFF**.
   - Keep **Inactivity timeout** **OFF**.
   - Keep **Single session per user** **OFF**.
   - Keep default JWT expiry (`3600` seconds) because `src/middleware.ts` refreshes rotating refresh tokens automatically into `400`-day cookies (`maxAge: 34560000`).
2. **Authentication -> Email Templates:**
   - Default Supabase templates only show a `"Sign in"` link (`{{ .ConfirmationURL }}`) and omit the 6-digit OTP code.
   - Open **Supabase Dashboard -> Authentication -> Email Templates** and update **both** **Magic Link** and **Confirm signup** so they display `{{ .Token }}` (and remove default boilerplate):
     - **Magic Link** subject: `Your 6-digit sign-in code | Ojaswani Yoga & Soundhealing`
     - **Magic Link** body:
       ```html
       <h2>Sign in to Ojaswani Yoga &amp; Soundhealing</h2>
       <p>Enter this 6-digit code on the login page:</p>
       <p style="font-size: 28px; font-weight: 600; letter-spacing: 6px; margin: 16px 0;">{{ .Token }}</p>
       <p>Or sign in directly from the link below:</p>
       <p><a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=magiclink">Sign in to your account</a></p>
       <p>This code expires shortly and can be used once.</p>
       ```
     - **Confirm signup** subject: `Confirm your email | Ojaswani Yoga & Soundhealing`
     - **Confirm signup** body:
       ```html
       <h2>Welcome to Ojaswani Yoga &amp; Soundhealing</h2>
       <p>Enter this 6-digit verification code to confirm your account:</p>
       <p style="font-size: 28px; font-weight: 600; letter-spacing: 6px; margin: 16px 0;">{{ .Token }}</p>
       <p>Or confirm via link:</p>
       <p><a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=signup">Confirm your account</a></p>
       <p>This code expires shortly and can be used once.</p>
       ```
   - *(Note: Ensure your Supabase Dashboard **URL Configuration -> Site URL** is set to `http://localhost:3000` in staging/local or your live canonical `https://...` domain in production so `{{ .SiteURL }}` matches.)*
3. **Authentication -> URL Configuration:**
   - Set **Site URL** to `https://your-canonical-domain` in production (or `https://yoga.ojaswani.workers.dev` while hosted on Cloudflare Workers `workers.dev`).
   - Add every required **Redirect URLs** entry:
     - `https://yoga.ojaswani.workers.dev/auth/callback`
     - `https://yoga.ojaswani.workers.dev/**`
     - `https://your-canonical-domain/auth/callback` (at custom-domain launch)
     - `https://www.your-canonical-domain/auth/callback` (at custom-domain launch, if www enabled)
     - `http://localhost:3000/auth/callback`
     - `http://localhost:3000/**`
4. **Optional Phone / SMS Login (`NEXT_PUBLIC_PHONE_LOGIN_ENABLED=1`):**
   - Requires configuring an SMS provider in Supabase (Twilio, MessageBird, Vonage, or Textlocal).
   - Sending transactional SMS in India requires **DLT registration**; using **Twilio WhatsApp OTP** is a compliant alternative before enabling `NEXT_PUBLIC_PHONE_LOGIN_ENABLED=1`.

### Auth Persistence Manual Test Matrix (Staging)
Verify before go-live:
1. Sign in via `/login` using email 6-digit OTP -> confirm redirect to `/account` and session persists across reload.
2. Close browser completely, wait more than 1 hour, reopen site -> confirm header still shows your account menu and `/account` loads without prompting for login.
3. Click **Log out** in the account menu -> confirm session clears cleanly and `/account` redirects to `/login?next=%2Faccount`.
4. Log in again with the same email -> confirm the same permanent `auth.users.id`, profile details, and historical registrations load intact.
5. Link email + phone on one account -> confirm either identifier resolves to the same user ID (and never creates a duplicate account).
6. Automated staging check (requires `.env.local` staging keys): `npx tsx scripts/verify-auth.ts`.

Add the studio owner's email(s) to the allowlist table:
```sql
insert into public.admin_allowlist (email)
values ('owner@yourdomain.example')
on conflict do nothing;
```

To inspect members in the Supabase SQL Editor:
```sql
select id, full_name, email, phone, interested_class, preferred_mode, registering_for, child_name, child_age, status, notes, consent_at, waiver_accepted_at, email_verified_at, created_at, sheet_synced_at, sheet_sync_attempts
from public.members
order by created_at desc;
```

## 3. Custom SMTP (Brevo) & Email Authentication (SPF, DKIM, DMARC)
Do not use Supabase's default mailer in production.
1. Add your custom domain in **Brevo -> Senders, Domains & Dedicated IPs -> Domains** and publish the three DNS records at your registrar/Cloudflare DNS:
   - **SPF (`TXT` on `@`):** include `include:spf.brevo.com` in your single SPF TXT record (`v=spf1 include:spf.brevo.com ~all`).
   - **DKIM (`CNAME` or `TXT`):** publish the Brevo DKIM keys (`mail._domainkey` / `brevo1._domainkey`, `brevo2._domainkey`) provided in the Brevo domain verification screen.
   - **DMARC (`TXT` on `_dmarc`):** `v=DMARC1; p=quarantine; rua=mailto:postmaster@your-canonical-domain` (or start with `p=none` while monitoring reports).
2. **Important Gmail Sender Limitation:** Sending via a personal Gmail address (`ojaswaniyogasoundhealing@gmail.com`) as the Brevo SMTP From address frequently fails DMARC alignment and Gmail spam checks because `gmail.com` owns DMARC/DKIM keys for `@gmail.com`, not Brevo. Use a verified **custom domain sender** (for example `noreply@your-canonical-domain`) before go-live.
3. In **Supabase Dashboard -> Authentication -> SMTP Settings**, enable **Custom SMTP** with host `smtp-relay.brevo.com`, port `587`, Brevo SMTP username, SMTP password/key, sender email (`noreply@your-canonical-domain`), and sender name (`Ojaswani Yoga & Soundhealing`).

## 4. End-to-End Live Data Flow Check (Signup -> Supabase -> Sheet -> OTP)
Run this check after every staging or production deploy:
1. Run the non-destructive route, indexing, and sync diagnostic:
   ```powershell
   npx tsx scripts/verify-live-flow.ts --url=https://yoga.ojaswani.workers.dev --check-supabase --trigger-sync
   ```
2. On `/join`, submit one real test registration (`full_name`, real inbox `email`, E.164 phone, consent checkbox, health waiver checkbox, Turnstile):
   - Confirm UI reaches the confirmation screen immediately.
   - Confirm the new row exists in Supabase `public.members` (`email_verified_at` is initially `null` unless verified, `consent_at` and `waiver_accepted_at` populated).
   - Within 5 minutes (`netlify/functions/sync-sheets.ts` runs `*/5 * * * *`), confirm `sheet_synced_at` is populated in Postgres and columns `A` through `O` appear in the target Google Sheet.
   - Click the OTP/magic link email delivered by Brevo -> confirm `/auth/callback` verifies cleanly and updates `email_verified_at` and Google Sheet column `Verified` from `no` to `yes` without duplicating the row.
   - Log in via `/login` with 6-digit OTP -> confirm `/account` loads persistent session.

## 5. Google Sheets Auto-Sync Setup
Create two separate Google Sheets (one **Staging** sheet, one **Production** sheet):
1. Create a Google Cloud Project, enable the **Google Sheets API**, and create a **Service Account** with a JSON key.
2. Share the target Google Sheet (Editor access) **only** with:
   - the Service Account `client_email`
   - the client's Google account
3. Rename the target tab to `Members` (or set `GOOGLE_SHEETS_TAB_NAME` accordingly).
4. Set `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` (preserving `\n`), and `GOOGLE_SHEETS_ID` in Netlify/hosting environment variables.
5. How automatic sync works:
   - On `/join` submit: Postgres (`members`) saves the row immediately (`sheet_synced_at` is `null`), then Next.js `after()` triggers an asynchronous background sync to append columns `A` through `O` (`Verified = no`, `Status = New`) and sets `sheet_synced_at`.
   - On email verification (`/auth/callback`): `email_verified_at` is set and `sheet_synced_at` is reset to `null`, triggering `after()` to update that exact email/name/child composite key row in Google Sheets from `no` to `yes` without duplicating the row.
   - On Admin CRM edits (`PATCH /api/admin/members/[id]`): `status` and `notes` updates reset `sheet_synced_at` to `null` and trigger `after()` sync so columns `N` (`Status`) and `O` (`Notes`) stay up to date.
   - Optional Enquiries tab sync: set `GOOGLE_SHEETS_SYNC_ENQUIRIES=1` and `GOOGLE_SHEETS_ENQUIRIES_TAB_NAME=Enquiries` to append `/api/enquiries` leads asynchronously as well.
   - Reliability safety net: `netlify/functions/sync-sheets.ts` schedules `/api/cron/sync-sheets` every 5 minutes on Netlify (using `CRON_SECRET` Bearer auth and `NEXT_PUBLIC_SITE_URL` / `URL`), while `vercel.json` remains intact for optional Vercel portability.
   - Admins manage Leads, Enquiries, Orders, Reviews moderation, and Customers from `/admin` and download a multi-sheet `.xlsx` export from `/api/admin/export`.

## 6. Razorpay Payments (UPI & Cards)
1. Complete Razorpay Merchant KYC and set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, and `RAZORPAY_WEBHOOK_SECRET` in hosting environment variables.
2. Register `https://your-canonical-domain/api/payments/webhook` in the Razorpay Dashboard Webhooks panel for events `payment.captured`, `order.paid`, `payment.failed`, and `refund.processed`.
3. Only set `NEXT_PUBLIC_PAYMENTS_ENABLED=1` after filling required e-commerce legal fields (`legal.entityName`, `contact.addressLine`, `legal.grievanceContactName`, `legal.cancellationAndRefundPolicy`) so `npm run prebuild` succeeds in production.

## 7. Indexing Safety, Cloudflare Turnstile & Hosting
1. **Automatic Indexing Protection:** `src/lib/indexing.ts`, `src/app/robots.ts`, `src/app/layout.tsx`, and `src/middleware.ts` automatically enforce `noindex, nofollow` (`robots.txt` `Disallow: /`, meta `robots`, and `X-Robots-Tag`) whenever `ALLOW_PENDING_CONTENT=1`, Netlify preview context (`deploy-preview` / `branch-deploy`), or a `.netlify.app` host is served. Once `domain.siteUrl` / `domain.canonicalHost` are set, `NEXT_PUBLIC_SITE_URL` matches the custom domain, and `ALLOW_PENDING_CONTENT` is removed, indexing unlocks automatically on the custom domain while requests to `.netlify.app` return a permanent `301` redirect to `https://<canonicalHost>`.
2. Create Turnstile widgets in Cloudflare (separate Staging and Production keys; add `yoga.ojaswani.workers.dev` and your custom domain to allowed hostnames).
3. **Cloudflare Workers Deployment (Worker name: `yoga`, URL: `https://yoga.ojaswani.workers.dev`):**
   - **Build-time public variables:** Next.js inlines `NEXT_PUBLIC_*` variables at `next build` time into client bundles and static outputs (`sitemap.xml`, `metadataBase`, Open Graph). Provide `NEXT_PUBLIC_SITE_URL=https://yoga.ojaswani.workers.dev`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, and (while client fields remain empty) `ALLOW_PENDING_CONTENT=1` via `.env.production` (gitignored), CI workflow `env:`, or shell env before running `npm run cf:build`. Never commit real values.
   - **Runtime secrets (Worker server):** Upload all 13 required keys (`ADMIN_EMAILS`, `ALLOW_PENDING_CONTENT`, `CRON_SECRET`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`, `GOOGLE_SHEETS_ID`, `GOOGLE_SHEETS_TAB_NAME`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY`) using `npx wrangler secret bulk <temp.json>` (or `npx wrangler secret put <KEY>`). Non-secret public values may alternatively live in `wrangler.jsonc` `vars`, while private keys stay strictly in Cloudflare secrets.
   - **Deploy command (PowerShell / Windows with Application Control):**
     ```powershell
     $env:ALLOW_PENDING_CONTENT="1"
     $env:NEXT_PUBLIC_SITE_URL="https://yoga.ojaswani.workers.dev"
     npm run cf:deploy
     ```
     *(`scripts/cf-deploy.mjs` copies `.open-next/cache` into `.open-next/assets/cdn-cgi/_next_cache` before calling `wrangler deploy` with `OPEN_NEXT_DEPLOY=true`, so all SSG/dynamic detail routes deploy cleanly without requiring local `workerd.exe`.)*
   - **Scheduled Sheets sync on Cloudflare Workers Free:** Point a free external cron (for example cron-job.org every 5 minutes) at `GET https://yoga.ojaswani.workers.dev/api/cron/sync-sheets` with header `Authorization: Bearer <CRON_SECRET>`.
4. **Optional Alternative Hosting:**
   - See `deploy/cloudflare/TRAFFIC_AND_CACHE.md` for Cloudflare Free DNS, `Full (strict)` SSL, Cache Rules, and Rate Limiting when paired with a custom domain or Oracle Cloud Always Free VM (`deploy/oci/`).
   - `netlify.toml` and `netlify/functions/sync-sheets.ts` remain available if deploying to Netlify instead.
5. Configure optional `NEXT_PUBLIC_GA_ID` and `NEXT_PUBLIC_META_PIXEL_ID` only if analytics are wanted; scripts remain blocked until visitors click Accept on the cookie banner.

## 8. Verification, Monitoring & Backups
- **Auth verification script (staging):** Run `npx tsx scripts/verify-auth.ts` against staging credentials.
- **Mobile Lighthouse:** Run `npx tsx scripts/run-lighthouse.ts` against a clean build (requires Chrome/Edge) and verify >= 90 across Performance, Accessibility, Best Practices, and SEO.
- **Sentry:** Set `NEXT_PUBLIC_SENTRY_DSN` and `SENTRY_DSN` (PII scrubbing and process-level memory/error telemetry are enabled in `src/instrumentation.ts` and `src/instrumentation-client.ts`).
- **Uptime monitor:** Point external monitor (e.g. UptimeRobot Free / Better Stack Free) at `https://your-domain/healthz` (`200 ok`, zero DB dependency), `https://your-domain/`, and `/join`.
- **Daily backup (`.github/workflows/daily-backup.yml`):**
  1. In GitHub Repository -> **Settings -> Secrets and variables -> Actions -> Repository secrets**, add all three required secrets (not Environment secrets, unless linked):
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `SUPABASE_SERVICE_ROLE_KEY`
     - `BACKUP_ENCRYPTION_PASSPHRASE` (strong random passphrase used by `openssl enc -aes-256-cbc -pbkdf2`)
  2. Note that GitHub `schedule:` cron workflows (`30 20 * * *` UTC / 02:00 IST) execute only from the default branch (`main`). Once secrets are saved and any workflow fixes are on `main`, trigger **Actions -> Daily Postgres Backup Export -> Run workflow** (`workflow_dispatch`) to verify a green run.
  3. Local export test (reads `.env.local` automatically if present): `npm run backup:members`.
- **Main branch protection (GitHub Repository Rulesets):**
  1. Open **Repository -> Settings -> Rules -> Rulesets -> New ruleset -> New branch ruleset** (or `Settings -> Branches -> Add branch protection rule`).
  2. Set **Enforcement status** to **Active**, **Targets** -> **Include default branch** (`main`).
  3. Enable:
     - **Restrict deletions**
     - **Block force pushes**
     - **Require a pull request before merging**
     - **Require status checks to pass** -> add the `verify` check from `.github/workflows/ci.yml` (`CI Verification`).
  4. Click **Create** so `main` stays protected while allowing clean merges from verified PRs.
