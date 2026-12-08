# Production Operations and Handover Guide

## 1. Complete Client Content (`content/site.ts`)
Populate every remaining empty field in `content/site.ts`:
- `domain.siteUrl` and `domain.canonicalHost`
- `brand.goldAccentHex` (sample directly from the client's Instagram post image)
- `contact` (`phoneDisplay`, `phoneE164`, `whatsappE164`, `email`, `addressLine`, `postalCode`, `googleMapsUrl`)
- `about` (`story`, `approach`) and `instructor` (`name`, `role`, `qualifications`, `bio`)
- `classes` (`duration`, `priceInr`, `schedule` for all 5 offerings)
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

Add the studio owner's email(s) to the allowlist table:
```sql
insert into public.admin_allowlist (email)
values ('owner@yourdomain.example')
on conflict do nothing;
```

To inspect members in the Supabase SQL Editor:
```sql
select id, full_name, email, phone, consent_at, email_verified_at, created_at, sheet_synced_at, sheet_sync_attempts
from public.members
order by created_at desc;
```

## 3. Custom SMTP (Resend or Brevo) for Magic Links
Do not use Supabase's default mailer in production.
1. Add your sending domain in Resend or Brevo and publish the required **SPF**, **DKIM**, and **DMARC** DNS records.
2. In Supabase Dashboard -> Authentication -> SMTP Settings, enable **Custom SMTP** with your Resend/Brevo SMTP host, port, username, password, and verified sender email.
3. In Supabase Dashboard -> Authentication -> URL Configuration:
   - Set **Site URL** to `https://your-canonical-domain`.
   - Add `https://your-canonical-domain/auth/callback` (and staging callback URL in staging) to **Redirect URLs**.

## 4. Google Sheets Auto-Sync Setup
Create two separate Google Sheets (one **Staging** sheet, one **Production** sheet):
1. Create a Google Cloud Project, enable the **Google Sheets API**, and create a **Service Account** with a JSON key.
2. Share the target Google Sheet (Editor access) **only** with:
   - the Service Account `client_email`
   - the client's Google account
3. Rename the target tab to `Members` (or set `GOOGLE_SHEETS_TAB_NAME` accordingly).
4. Set `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` (preserving `\n`), and `GOOGLE_SHEETS_ID` in Vercel environment variables.
5. How automatic sync works:
   - On `/join` submit: Postgres (`members`) saves the row immediately (`sheet_synced_at` is `null`), then Next.js `after()` triggers an asynchronous background sync to append the row with `Verified = no` and sets `sheet_synced_at`.
   - On email verification (`/auth/callback`): `email_verified_at` is set and `sheet_synced_at` is reset to `null`, triggering `after()` to update that exact email row in Google Sheets from `no` to `yes` without duplicating the row.
   - Reliability safety net: `vercel.json` schedules `/api/cron/sync-sheets` every 5 minutes (authenticated via `CRON_SECRET`) to retry any unsynced rows (`sheet_synced_at is null`).
   - Admins can also view live Realtime updates, trigger manual sync, and download `.xlsx` from `/admin`.

## 5. Cloudflare Turnstile & Hosting (Vercel Pro)
1. Create Turnstile widgets in Cloudflare (separate Staging and Production keys; set allowed hostnames).
2. Connect the GitHub repository to **Vercel Pro** (allows commercial use).
3. Configure all variables from `.env.example` in Vercel Environment Variables (`Production` vs `Preview`/Staging).
4. Attach the custom domain in Vercel Project -> Settings -> Domains, enable HTTPS, and configure `www` <-> apex redirect to match `siteContent.domain.canonicalHost`.

## 6. Monitoring & Backups
- **Sentry**: Set `NEXT_PUBLIC_SENTRY_DSN` and `SENTRY_DSN` (PII scrubbing is enabled in `src/instrumentation.ts` and `src/instrumentation-client.ts`).
- **Uptime monitor**: Point external monitor (e.g. Better Stack / UptimeRobot) at `https://your-domain/` and `https://your-domain/api/health`, plus `/join`.
- **Daily backup**: Set GitHub repository secrets `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `BACKUP_ENCRYPTION_PASSPHRASE` for `.github/workflows/daily-backup.yml`.
