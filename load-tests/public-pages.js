import http from "k6/http";
import { check, sleep } from "k6";

const BASE_URL = __ENV.STAGING_URL;

if (!BASE_URL || !BASE_URL.startsWith("https://") && !BASE_URL.startsWith("http://localhost")) {
  throw new Error("Set STAGING_URL to your staging deployment or http://localhost:3000.");
}

export const options = {
  stages: [
    { duration: "30s", target: 50 },
    { duration: "1m", target: 200 },
    { duration: "1m", target: 200 },
    { duration: "30s", target: 0 },
  ],
  thresholds: {
    http_req_duration: ["p(95)<500"],
    http_req_failed: ["rate<0.01"],
  },
};

export default function () {
  const home = http.get(`${BASE_URL}/`);
  check(home, {
    "home status is 200": (r) => r.status === 200,
  });

  sleep(0.5);

  const classes = http.get(`${BASE_URL}/classes`);
  check(classes, {
    "classes status is 200": (r) => r.status === 200,
  });

  sleep(0.5);
}
