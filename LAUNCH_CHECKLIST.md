# Launch Checklist

Run `npm run prebuild` and `npm run launch-check` (with `LAUNCH_URL=https://your-domain`) before go-live.

- [ ] Custom domain set in `content/site.ts`, HTTPS enforced, and `www` / non-`www` redirected to one canonical host
- [ ] All pending client facts populated in `content/site.ts` (timetable, prices, address, gold hex sampled from Instagram post, about text, instructor bio, legal entity & retention) and `ALLOW_PENDING_CONTENT` unset in production
- [ ] Zumba (`classes[].enabled`) confirmed by client before enabling (`false` by default without licence confirmation)
- [ ] Original client SVG vector logo supplied and swapped in (until then, cropped transparent PNGs are used in `BrandLogo.tsx`, `SiteHeader.tsx`, and `SiteFooter.tsx`)
- [x] Favicon set (`favicon.ico`, `favicon-32x32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest`) and `og-image.png` generated from client lotus/logo mark
- [ ] `/privacy` and `/terms` reviewed by a lawyer, return HTTP 200, and linked in footer and `/join`
- [x] Exact Instagram (`https://www.instagram.com/ojaswani.yoga_soundhealing`) and LinkedIn (`https://www.linkedin.com/in/ojaswani-sharma-135646454`) links present with `rel="noopener noreferrer"`
- [ ] Zero `lorem`, `TODO`, `placeholder`, `coming soon`, emoji, em dash, en dash, `made with`, `powered by`, or generator meta tags in rendered HTML
- [ ] `sitemap.xml` and `robots.txt` reachable on canonical domain (and `sitemap.xml` excludes disabled offerings)
- [ ] Signup, verification, CRM status/notes update (`0004`), and Google Sheet sync verified end-to-end on staging (columns `A` to `O`)
- [ ] Cookie consent banner tested: zero analytics calls until visitor clicks Accept
- [ ] Load test results measured and saved in `LOAD_TEST.md` (p95 < 500 ms, error rate < 1%)
- [ ] Lighthouse mobile >= 90 across Performance, Accessibility, Best Practices, SEO
- [ ] Uptime monitor active on `/` and `/api/health`
- [ ] Daily backup GitHub Action secrets configured (`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `BACKUP_ENCRYPTION_PASSPHRASE`)
