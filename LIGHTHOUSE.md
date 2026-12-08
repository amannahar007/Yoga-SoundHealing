# Lighthouse Mobile Audit

## Local Production Build Audit (`http://127.0.0.1:3105`)
Executed via `npx tsx scripts/run-lighthouse.ts` against `next start` (`form-factor=mobile`, Chrome headless):

- **Performance**: `100 / 100`
  - First Contentful Paint: `0.8 s`
  - Largest Contentful Paint: `0.8 s`
  - Speed Index: `1.1 s`
  - Total Blocking Time: `50 ms`
  - Cumulative Layout Shift: `0.001`
- **Accessibility**: `100 / 100`
- **Best Practices**: `100 / 100`
- **SEO**: `100 / 100`

## Staging / Production Audit
Run against your deployed staging or production HTTPS URL once `content/site.ts` and environment variables are populated:
```powershell
$env:LIGHTHOUSE_URL="https://staging.your-domain.example"
npx tsx scripts/run-lighthouse.ts
```
