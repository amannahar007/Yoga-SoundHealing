# Client Handoff Checklist

Before flipping the production `prebuild` gate (`ALLOW_PENDING_CONTENT` unset) and launching publicly, collect and confirm the items below from the client.

## 1. Studio Details & Offerings (`content/site.ts`)
- [ ] **Studio address in Rajkot:** Street address, landmark, pin code (`contact.addressLine`, `contact.postalCode`), and Google Maps share link (`contact.googleMapsUrl`).
- [ ] **Class timetable (`classes[].schedule` & `classes[].duration`):** Exact days, times, mode (`Online` / `Offline`), and session duration for each enabled offering.
- [ ] **Pricing & packages (`classes[].priceInr` / `packages[]`):** Exact fees in INR, validity, and optional Razorpay or UPI payment links (`paymentUrl`). Confirm whether any free trial is offered (`offers.freeTrialEnabled`).
- [ ] **Zumba licence/authorisation:** Written confirmation that the instructor holds an active Zumba instructor licence before changing `classes` (`zumba.enabled`) from `false` to `true`.
- [ ] **About & Instructor details (`about.*`, `instructor.*`):** Client-approved studio story, teaching approach, instructor full name, role, qualifications/certifications, and short bio.

## 2. Visual & Brand Assets
- [ ] **Original vector logo (`SVG` or `.ai`):** Replace temporary cropped PNGs in `BrandLogo.tsx`.
- [ ] **Instagram post screenshots:** Sample the exact soft gold accent hex (`brand.goldAccentHex`).
- [ ] **Real studio & session photos:** Instructor portrait, studio interior, sound healing bowls, online/offline classes (placed under `public/photos/` and linked in `content/site.ts`).
- [ ] **Written consent for any testimonials (`testimonials[]`):** Screenshot or written permission from each named reviewer.

## 3. Domain, Email & Infrastructure
- [ ] **Custom production domain & canonical host preference:** e.g. `https://...` (`apex` vs `www`), connected on Vercel Pro (commercial-use plan).
- [ ] **Production Supabase project (Mumbai `ap-south-1`, paid plan):** Separate from staging so it never auto-pauses; migrations `0001` through `0004` applied; owner email(s) added to `admin_allowlist`.
- [ ] **Custom SMTP for magic-link emails:** Set up a domain email provider such as **Resend** or **Brevo** with **SPF, DKIM, and DMARC** DNS records on the client's domain. **Do not use a personal Gmail account or Supabase's default mailer in production** to avoid spam folders and strict sending limits.
- [ ] **Cloudflare Turnstile production keys:** Separate production Site Key and Secret Key scoped to the production hostname.
- [ ] **Production Google Sheet & Service Account:** Dedicated production spreadsheet shared **only** with the service account (`Editor`) and the client's Google account.
- [ ] **Analytics IDs (optional):** GA4 Measurement ID (`NEXT_PUBLIC_GA_ID`) and Meta Pixel ID (`NEXT_PUBLIC_META_PIXEL_ID`).
- [ ] **Sentry DSN & daily backup secrets:** Set `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN`, and GitHub Action backup passphrase.

## 4. Mandatory Legal Review
- [ ] **Lawyer review of `/privacy`, `/terms`, and health waiver:** Have a qualified lawyer in India review the Privacy Policy (DPDP Act 2023 consent, children's registration, and data processors), Terms of Service, health & safety acknowledgement waiver, and any cancellation/refund policy before launch. Also confirm `legal.entityName`, `legal.grievanceContactName`, `legal.effectiveDate`, and `legal.retentionPeriod`.
