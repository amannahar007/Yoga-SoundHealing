# Launch Checklist

Run `npm run prebuild` and `npm run launch-check` (with `LAUNCH_URL=https://your-domain`) before go-live.

- [ ] Custom domain set in `content/site.ts`, HTTPS enforced, and `www` / non-`www` redirected to one canonical host
- [ ] All pending client facts populated in `content/` (address, Maps link, class schedules, service/product fees, product photos, shipping & GST config, gold hex, legal entity, grievance contact, retention & refund terms) and `ALLOW_PENDING_CONTENT` unset in production
- [ ] Written client confirmation for reference pricing (`Sound Healing TTC`: `₹35,000` -> `₹24,000`, `Self Healing Course`: `₹24,000` -> `₹16,000`) and Zumba licence (`zumba-classes.enabled` stays `false` until confirmed)
- [ ] Original client SVG vector logo supplied and swapped in (`BrandLogo.tsx`, `SiteHeader.tsx`, `SiteFooter.tsx`)
- [x] Favicon set (`favicon.ico`, `favicon-32x32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest`) and `og-image.png` generated from client lotus/logo mark
- [ ] `/privacy`, `/terms`, `/shipping-returns`, `/refund-policy`, and `/join` health waiver reviewed by a qualified Indian lawyer
- [x] Exact Instagram (`https://www.instagram.com/ojaswani.yoga_soundhealing`) and LinkedIn (`https://www.linkedin.com/in/ojaswani-sharma-135646454`) links present with `rel="noopener noreferrer"`
- [x] `Recorded Workshops` removed everywhere, zero medical treatment claims, zero fabricated reviews
- [ ] Zero `lorem`, `TODO`, `placeholder`, `coming soon`, emoji, em dash, en dash, `made with`, `powered by`, or generator meta tags in rendered HTML
- [ ] `sitemap.xml` and `robots.txt` reachable on canonical domain and exclude disabled offerings (`zumba-classes`)
- [ ] Migrations `0001` through `0009` applied in Staging and Production Supabase (`ap-south-1`, paid plan)
- [ ] Persistent auth matrix verified (`scripts/verify-auth.ts` + 1+ hour browser reopen test)
- [ ] `/join`, `/api/enquiries`, `/admin` CRM, and Google Sheet sync verified end-to-end on staging
- [ ] If `NEXT_PUBLIC_PAYMENTS_ENABLED=1`: Razorpay KYC live keys, webhook secret, private `digital-products` bucket, test payment + `/account/downloads` verified
- [ ] Cookie consent banner tested: zero analytics calls until visitor clicks Accept
- [ ] Load test results measured and saved in `LOAD_TEST.md` (p95 < 500 ms, error rate < 1%)
- [ ] Lighthouse mobile >= 90 across Performance, Accessibility, Best Practices, SEO
- [ ] Uptime monitor active on `/`, `/api/health`, and `/join`
- [ ] Daily backup GitHub Action secrets configured (`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `BACKUP_ENCRYPTION_PASSPHRASE`)
