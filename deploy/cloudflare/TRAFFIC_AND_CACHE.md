# Cloudflare Free Traffic Management, CDN, SSL & Monitoring Setup

Cloudflare Free manages all public edge traffic, DNS, SSL/TLS, static asset caching, DDoS protection, rate limiting, and analytics in front of the origin server (Oracle Cloud Always Free VM or Netlify Free standby).

## 1. Authoritative DNS Records (Cloudflare Free)
1. Add your domain (for example `ojaswaniyoga.com`, `ojaswanisoundhealing.com`, or `ojaswani.in`) to a **Cloudflare Free** account and update the registrar's nameservers to the two assigned Cloudflare nameservers.
2. Add origin DNS records:
   - `A` record `@` -> `<OCI_VM_PUBLIC_IP>` -> **Proxied (Orange cloud)**
   - `A` or `CNAME` `www` -> `<your-apex-domain>` -> **Proxied (Orange cloud)**
   - Keep **Brevo SMTP** verification records (`TXT` SPF, `TXT`/`CNAME` DKIM, `_dmarc` `TXT`) set to **DNS only (Grey cloud)**.

## 2. SSL / TLS & Edge Security
- **SSL/TLS -> Overview:** Set encryption mode to **Full (strict)**.
- **SSL/TLS -> Origin Server:** Create a free **15-year Cloudflare Origin Certificate** and install the cert/key on the OCI VM Nginx server (`/etc/ssl/cloudflare/origin.pem` and `origin.key`).
- **SSL/TLS -> Edge Certificates:** Enable **Always Use HTTPS**, **Automatic HTTPS Rewrites**, **Minimum TLS 1.2**, and **TLS 1.3**.
- **Network:** Enable **HTTP/3 (with QUIC)** and **WebSockets** (for Supabase Realtime in `/admin`, which connects directly to `*.supabase.co` as configured in `next.config.ts`).

## 3. Caching & Cache Poisoning Prevention (Cloudflare Cache Rules)
Even though Next.js sets strict `Cache-Control` and `CDN-Cache-Control` headers in `next.config.ts`, mirror these two Cache Rules in **Cloudflare Dashboard -> Caching -> Cache Rules** (Free plan includes up to 10 rules):

### Rule 1: Bypass Private, Auth & API Traffic (Priority 1)
- **Match when (`OR` / Expression):**
  `(starts_with(http.request.uri.path, "/api/") or starts_with(http.request.uri.path, "/auth/") or starts_with(http.request.uri.path, "/admin") or starts_with(http.request.uri.path, "/account") or starts_with(http.request.uri.path, "/checkout") or starts_with(http.request.uri.path, "/join") or starts_with(http.request.uri.path, "/login") or starts_with(http.request.uri.path, "/signup") or starts_with(http.request.uri.path, "/healthz") or http.cookie contains "sb-")`
- **Cache eligibility:** **Bypass cache**

### Rule 2: Cache Public Static Assets Globally (Priority 2)
- **Match when (`OR` / Expression):**
  `(starts_with(http.request.uri.path, "/_next/static/") or starts_with(http.request.uri.path, "/products/") or starts_with(http.request.uri.path, "/founder/") or starts_with(http.request.uri.path, "/brand/"))`
- **Cache eligibility:** **Eligible for cache**
- **Edge TTL:** Use cache-control header if present (origin serves `public, max-age=604800, stale-while-revalidate=2592000` and `CDN-Cache-Control: public, max-age=2592000`, and `/_next/static/` is content-hashed & immutable).
- **Browser TTL:** Respect origin.

## 4. Traffic Protection & Rate Limiting (Free Plan)
- **Security -> WAF -> Rate limiting rules** (Free plan allows **1 free rule** per zone):
  - Rule name: `Protect Signup and OTP Endpoints`
  - Match: `(http.request.uri.path in {"/api/join" "/api/enquiries" "/api/auth/send-otp"} and http.request.method eq "POST")`
  - Characteristic: `IP`
  - Rate: `20 requests per 1 minute` -> Action: **Block** for `1 minute`.
  *(Application-level SHA-256 rate limiting in Upstash/Supabase + Cloudflare Turnstile remain active behind this edge layer.)*

## 5. Free Traffic Monitoring & Health Checks
- **Cloudflare Web Analytics (Free, privacy-friendly):** Add the Cloudflare Web Analytics JS beacon or Cloudflare-injected script for zero-cookie visitor counts, Core Web Vitals, top routes, and page latency (check CSP `script-src` / `connect-src` allowlist before enabling automatic injection, or view Cloudflare's zero-JS server-side **Analytics & Logs -> HTTP Traffic**!).
  - **Analytics & Logs -> HTTP Traffic** requires **zero browser scripts** and gives you: Total Requests, Cached vs Uncached Bandwidth, Cache Hit Ratio, HTTP 2xx/4xx/5xx Breakdown, and Origin Response Latency for `$0`.
- **External Uptime Monitoring (`free-for-dev` compatible):** Configure UptimeRobot Free (5-minute checks) or Better Stack Free on:
  - `https://<your-domain>/healthz` (expects HTTP `200` and text `"ok"`, does not query Supabase/Brevo)
  - `https://<your-domain>/` (homepage availability)
- **Cloudflare Notifications (Free):** Enable **HTTP 5xx spike alerts** and **Origin unreachable alerts** via email under **Notifications -> Add**.

## 6. Deployment Cache Invalidation
When deploying a new release on OCI, `/_next/static/*` hashes automatically update cleanly. If you also want to purge cached HTML/ISR pages on deploy without wiping unchanged media unnecessarily, run a targeted Cloudflare Cache Purge API call (with a scoped **Zone -> Cache Purge** token) or purge `/`, `/shop`, `/courses`, `/services` explicitly.
