# Client Handoff Checklist

Before removing `ALLOW_PENDING_CONTENT=1` and launching publicly in production, collect, verify, and populate every item below with the client.

## 1. Studio Information & Program Details (`content/`)
- [ ] **Founder photo & hero studio composite review:** Untouched portrait [`public/founder/ojaswani-sharma.jpg.jpeg`](file:///E:/Yoga%20soundhealing/public/founder/ojaswani-sharma.jpg.jpeg) (`1086 x 1448`) appears in Meet the Founder and `/about`; front-facing studio asana visual [`public/theme/hero-founder-asana.jpg`](file:///E:/Yoga%20soundhealing/public/theme/hero-founder-asana.jpg) (`1248 x 832`) and singing bowl visual [`public/theme/sound-bowl-feature.jpg`](file:///E:/Yoga%20soundhealing/public/theme/sound-bowl-feature.jpg) (`1152 x 864`) power the homepage theme — confirm keeping them or supply fresh studio photographs to swap cleanly.
- [ ] **Studio address & Maps link:** Street address, landmark, postal PIN code (`contact.addressLine`, `contact.postalCode`), and Google Maps share link (`contact.googleMapsUrl`).
- [ ] **Services pricing & schedules (`content/services.ts`):** Confirm per-session / monthly fees (`priceInr`), duration, and batch timetables (`schedule`) across active services.
- [ ] **Course batch dates & venues (`content/courses.ts`):** Next upcoming batch start dates, session timings, and venue locations.
- [ ] **Zumba trademark confirmation:** Written confirmation of active Zumba instructor licence before changing `zumba-classes.enabled` from `false` to `true`.
- [ ] **Reference pricing substantiation ("Needs client confirmation"):** Written confirmation that the struck-through prior fees shown on `Sound Healing TTC` (`₹35,000` -> `₹24,000`) and `Self Healing Course` (`₹24,000` -> `₹16,000`) were genuinely offered/charged previously, in compliance with consumer-protection rules on reference pricing.

## 2. Shop Inventory, Shipping & GST (`content/shop.ts`, `content/site.ts`)
- [ ] **Product catalogue pricing & photos:** Confirm retail prices (`priceInr`, optional verified `compareAtInr`), item descriptions, clothing sizes/variants, and real product photography (`public/photos/`).
- [ ] **Shipping configuration (`siteContent.shipping`):** Delivery coverage (`serviceablePinCodes`), flat shipping rate (`flatFeeInr`), free shipping threshold (`freeAboveInr`), processing days, delivery window, and return window days. Physical `"Buy Now"` stays hidden until `shipping.configured = true`.
- [ ] **GST details (`siteContent.gst`):** GST registration applicability, `GSTIN`, HSN/SAC codes if taxable, and registered state details.
- [ ] **Digital downloadable files (`digitalStoragePath`):** Final PDF e-books, workbooks, and MP3/M4A audio files ready to upload to the private Supabase `digital-products` Storage bucket before toggling `buyEnabled: true`.

## 3. Visual & Brand Assets
- [ ] **Original vector logo (`SVG` or `.ai`):** Replace temporary cropped raster PNG lockups in `BrandLogo.tsx`.
- [ ] **Gold accent colour hex (`brand.goldAccentHex`):** Sample the exact gold accent hex from client Instagram posts.

## 4. Infrastructure, Auth, Email, SMS & Payments
- [ ] **Custom production domain & canonical host (`domain.siteUrl`, `domain.canonicalHost`):** Configure on Vercel Pro (commercial plan) with HTTPS and `www`/apex canonical redirect.
- [ ] **Production & Staging Supabase projects (Mumbai `ap-south-1`, paid plan):** Apply migrations `0001` through `0009`, add owner emails to `public.admin_allowlist`, configure Dashboard Auth Sessions (`Time-box = OFF`, `Inactivity = OFF`, `Single session = OFF`), include `{{ .Token }}` in OTP email templates, and configure Redirect URLs.
- [ ] **Custom SMTP for Auth & transactional email:** Configure **Resend** or **Brevo** with **SPF, DKIM, and DMARC** DNS records on the client's domain. **Do not use personal Gmail or Supabase default SMTP in production.**
- [ ] **Optional Mobile OTP Login (`NEXT_PUBLIC_PHONE_LOGIN_ENABLED=1`):** Configure Twilio / MessageBird / Vonage / Textlocal in Supabase. Note that SMS in India requires **DLT registration**; **Twilio WhatsApp OTP** is a compliant alternative. Keep disabled (`0`) until provider + DLT setup is verified.
- [ ] **Razorpay KYC & Live Keys:** Complete Razorpay merchant KYC, obtain `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, configure `https://<domain>/api/payments/webhook` with `RAZORPAY_WEBHOOK_SECRET`, and flip `NEXT_PUBLIC_PAYMENTS_ENABLED=1` once legal terms are approved.
- [ ] **Cloudflare Turnstile:** Configure separate Staging and Production Turnstile widgets scoped to exact hostnames.
- [ ] **Google Sheet & Service Account:** Dedicated Google Sheet shared (`Editor`) **only** with the GCP service account and the client's Google account.
- [ ] **Optional Marketing Analytics:** Supply `NEXT_PUBLIC_GA_ID` and `NEXT_PUBLIC_META_PIXEL_ID` if tracking is desired (cookie-consent gated).
- [ ] **Monitoring & Backups:** Set Sentry DSNs, uptime checks (`/`, `/api/health`, `/join`), and GitHub Action backup secrets.

## 5. Mandatory Legal Review
- [ ] **Qualified Indian lawyer review required before launch:** Review `/privacy` (DPDP Act 2023 notice, child consent, data processors), `/terms` (class waiver, health disclaimer, Rajkot jurisdiction), `/shipping-returns` (Consumer Protection E-Commerce Rules), `/refund-policy`, and `/join` health waiver. Populate `legal.entityName`, `legal.grievanceContactName`, `legal.effectiveDate`, `legal.retentionPeriod`, and `legal.cancellationAndRefundPolicy`.
- [ ] **Written permission for testimonials/reviews:** Archive explicit consent before publishing any external testimonial under `siteContent.testimonials`.
