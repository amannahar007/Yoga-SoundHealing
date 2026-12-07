# Load Testing Report

## Scripts Included
- `load-tests/public-pages.js`: Ramps `/` and `/classes` up to 200 virtual users (`p(95) < 500 ms`, error rate `< 1%`).
- `load-tests/signup-staging.js`: Sends steady-rate signups with unique generated payloads against **staging only** (`STAGING_URL` must target staging or localhost, paired with a separate staging Supabase project, staging Turnstile test secret `1x0000000000000000000000000000000AA`, and staging Google Sheet).

## Commands to Run Against Staging
```powershell
$env:STAGING_URL="https://staging.your-domain.example"
k6 run load-tests/public-pages.js

$env:STAGING_URL="https://staging.your-domain.example"
$env:TURNSTILE_TEST_TOKEN="XXXX.DUMMY.TOKEN.XXXX"
k6 run load-tests/signup-staging.js
```

## Measured Results
- **Status**: Not yet executed.
- **Reason**: `k6` is not installed in the local environment and no staging deployment URL or staging Supabase/Turnstile credentials have been provided yet.
- **Policy**: No synthetic or unmeasured performance figures are recorded here. Run the commands above once staging is deployed and record actual p95 latency and error rates below.
