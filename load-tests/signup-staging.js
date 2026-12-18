import http from "k6/http";
import { check } from "k6";

const BASE_URL = __ENV.STAGING_URL;
const TURNSTILE_TEST_TOKEN = __ENV.TURNSTILE_TEST_TOKEN || "XXXX.DUMMY.TOKEN.XXXX";

if (!BASE_URL) {
  throw new Error("STAGING_URL must be set to your staging environment URL.");
}

// Guard against accidentally targeting production or writing test rows to production sheet
if (
  __ENV.ALLOW_PRODUCTION_LOAD_TEST === "true" ||
  (!BASE_URL.includes("staging") && !BASE_URL.includes("localhost") && !BASE_URL.includes("127.0.0.1"))
) {
  throw new Error(
    "Refusing to run signup load test unless STAGING_URL explicitly targets staging or localhost."
  );
}

export const options = {
  scenarios: {
    steady_signup: {
      executor: "constant-arrival-rate",
      rate: 2,
      timeUnit: "1s",
      duration: "1m",
      preAllocatedVUs: 10,
      maxVUs: 30,
    },
  },
  thresholds: {
    http_req_duration: ["p(95)<500"],
    http_req_failed: ["rate<0.01"],
  },
};

export default function () {
  const uniqueSuffix = `${__VU}${__ITER}${Date.now() % 100000}`.slice(-8).padStart(8, "0");
  const payload = JSON.stringify({
    fullName: `Staging Check ${__VU}`,
    email: `staging.test.${__VU}.${__ITER}.${Date.now()}@example.invalid`,
    phone: `+9198${uniqueSuffix}`,
    interestedClass: "yoga-women",
    preferredMode: "Either",
    registeringFor: "Myself",
    consent: true,
    waiverAccepted: true,
    turnstileToken: TURNSTILE_TEST_TOKEN,
  });

  const res = http.post(`${BASE_URL}/api/join`, payload, {
    headers: { "Content-Type": "application/json" },
  });

  check(res, {
    "signup accepted or rate-limited cleanly": (r) =>
      r.status === 201 || r.status === 200,
  });
}
