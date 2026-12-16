import { NextResponse } from "next/server";
import { z } from "zod";
import { logError, logWarn } from "@/lib/logger";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { sanitizeNextPath } from "@/lib/security/redirect";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { resolveRequestOrigin } from "@/lib/site-config";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { E164_REGEX, INDIAN_MOBILE_REGEX, normalizePhoneNumber } from "@/lib/validation/signup";

export const dynamic = "force-dynamic";

const sendOtpSchema = z.discriminatedUnion("channel", [
  z.object({
    channel: z.literal("email"),
    identifier: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address.")
      .max(254, "Email address is too long."),
    turnstileToken: z.string().trim().min(1, "Please complete the verification check."),
    nextPath: z.string().optional(),
  }),
  z.object({
    channel: z.literal("phone"),
    identifier: z
      .string()
      .transform((v) => normalizePhoneNumber(v))
      .refine((val) => {
        if (val.startsWith("+91")) {
          return INDIAN_MOBILE_REGEX.test(val);
        }
        return E164_REGEX.test(val);
      }, "Please enter a valid 10-digit Indian mobile number starting with 6 to 9 or an E.164 phone number."),
    turnstileToken: z.string().trim().min(1, "Please complete the verification check."),
    nextPath: z.string().optional(),
  }),
]);

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store, private, max-age=0" };

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request payload." },
      { status: 400, headers }
    );
  }

  const parsed = sendOtpSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Please check your details.",
      },
      { status: 400, headers }
    );
  }

  if (
    parsed.data.channel === "phone" &&
    process.env.NEXT_PUBLIC_PHONE_LOGIN_ENABLED !== "1"
  ) {
    return NextResponse.json(
      { ok: false, message: "Mobile login is not enabled right now." },
      { status: 404, headers }
    );
  }

  const clientIp = getClientIp(request);

  try {
    const turnstile = await verifyTurnstileToken(
      parsed.data.turnstileToken,
      clientIp === "unknown" ? null : clientIp
    );
    if (!turnstile.ok) {
      logWarn("auth_otp_turnstile_failed", { codes: turnstile.errorCodes ?? [] });
      return NextResponse.json(
        { ok: false, message: "Verification failed. Please reload the check and try again." },
        { status: 400, headers }
      );
    }

    const ipLimit = await enforceRateLimit("auth-otp-ip", clientIp, 12, 900);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { ok: false, message: "Too many sign-in attempts. Please wait a few minutes." },
        { status: 429, headers }
      );
    }

    const idLimit = await enforceRateLimit("auth-otp-id", parsed.data.identifier, 5, 900);
    if (!idLimit.allowed) {
      return NextResponse.json(
        {
          ok: false,
          message: "Please wait a minute before requesting another code for this contact.",
        },
        { status: 429, headers }
      );
    }

    const supabase = await getSupabaseServerClient();
    const safeNext = sanitizeNextPath(parsed.data.nextPath, "/account");

    if (parsed.data.channel === "email") {
      const siteUrl = resolveRequestOrigin(request);
      const { error } = await supabase.auth.signInWithOtp({
        email: parsed.data.identifier,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(safeNext)}`,
        },
      });
      if (error) {
        logWarn("auth_email_otp_error", { status: error.status });
        const msg =
          error.status === 429
            ? "Please wait 60 seconds before requesting another email code."
            : "Could not send verification code right now. Please try again shortly.";
        return NextResponse.json(
          { ok: false, message: msg },
          { status: error.status === 429 ? 429 : 400, headers }
        );
      }
      return NextResponse.json(
        {
          ok: true,
          channel: "email",
          identifier: parsed.data.identifier,
          message: "Check your email for a 6-digit sign-in code or link.",
        },
        { status: 200, headers }
      );
    }

    const { error } = await supabase.auth.signInWithOtp({
      phone: parsed.data.identifier,
      options: {
        shouldCreateUser: true,
      },
    });
    if (error) {
      logWarn("auth_sms_otp_error", { status: error.status });
      return NextResponse.json(
        { ok: false, message: "Could not send SMS code right now. Please try again shortly." },
        { status: error.status === 429 ? 429 : 400, headers }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        channel: "phone",
        identifier: parsed.data.identifier,
        message: "Check your phone for a 6-digit verification code.",
      },
      { status: 200, headers }
    );
  } catch (err) {
    logError("auth_send_otp_unhandled", err);
    return NextResponse.json(
      { ok: false, message: "Authentication service unavailable. Please try again later." },
      { status: 500, headers }
    );
  }
}
