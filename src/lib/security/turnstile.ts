interface TurnstileResponse {
  success: boolean;
  "error-codes"?: string[];
}

import { fetchWithTimeout } from "@/lib/security/fetch-timeout";

export async function verifyTurnstileToken(
  token: string,
  remoteIp: string | null
): Promise<{ ok: boolean; errorCodes?: string[] }> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secretKey) {
    return { ok: false, errorCodes: ["missing-turnstile-secret"] };
  }

  const body = new URLSearchParams({
    secret: secretKey,
    response: token,
  });
  if (remoteIp) {
    body.set("remoteip", remoteIp);
  }

  const response = await fetchWithTimeout("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
    cache: "no-store",
  });

  if (!response.ok) {
    return { ok: false, errorCodes: [`http-${response.status}`] };
  }

  const data = (await response.json()) as TurnstileResponse;
  return {
    ok: Boolean(data.success),
    errorCodes: data["error-codes"],
  };
}
