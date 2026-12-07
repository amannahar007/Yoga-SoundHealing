import { createClient } from "@supabase/supabase-js";
import { after, NextResponse } from "next/server";
import { siteContent } from "@content/site";
import { logError, logInfo, logWarn } from "@/lib/logger";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { syncUnsyncedMembers } from "@/lib/sheets/sync";
import { getPublicSiteUrl } from "@/lib/site-config";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { signupFormSchema } from "@/lib/validation/signup";

export const dynamic = "force-dynamic";

const GENERIC_SUCCESS_MESSAGE =
  "Thank you. Check your email inbox for a verification link to confirm your registration.";

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function getAnonAuthClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) {
    throw new Error("Missing public Supabase credentials.");
  }
  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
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

  const parsed = signupFormSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      { ok: false, message: "Please check the form fields.", errors: fieldErrors },
      { status: 400, headers }
    );
  }

  const clientIp = getClientIp(request);

  try {
    const turnstile = await verifyTurnstileToken(
      parsed.data.turnstileToken,
      clientIp === "unknown" ? null : clientIp
    );
    if (!turnstile.ok) {
      logWarn("signup_turnstile_failed", { codes: turnstile.errorCodes ?? [] });
      return NextResponse.json(
        {
          ok: false,
          message: "Verification failed. Please reload the check and try again.",
        },
        { status: 400, headers }
      );
    }

    const ipLimit = await enforceRateLimit("join-ip", clientIp, 10, 900);
    if (!ipLimit.allowed) {
      logWarn("signup_ip_rate_limited");
      return NextResponse.json(
        {
          ok: false,
          message: "Too many attempts. Please wait a few minutes before trying again.",
        },
        { status: 429, headers }
      );
    }

    const emailLimit = await enforceRateLimit("join-email", parsed.data.email, 3, 900);
    if (!emailLimit.allowed) {
      logWarn("signup_email_rate_limited");
      return NextResponse.json(
        {
          ok: false,
          message: "Too many attempts for this email. Please check your inbox or wait a few minutes.",
        },
        { status: 429, headers }
      );
    }

    const service = getSupabaseServiceClient();
    const nowIso = new Date().toISOString();

    const { error: insertError } = await service.from("members").insert({
      full_name: parsed.data.fullName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      consent_at: nowIso,
      consent_policy_version: siteContent.legal.policyVersion,
    });

    if (insertError) {
      if (insertError.code === "23505") {
        // Never reveal whether email or phone already exists
        logInfo("signup_duplicate_masked");
        return NextResponse.json(
          { ok: true, message: GENERIC_SUCCESS_MESSAGE },
          { status: 200, headers }
        );
      }
      logError("signup_insert_failed", insertError, { code: insertError.code });
      return NextResponse.json(
        { ok: false, message: "Could not save your registration right now. Please try again." },
        { status: 500, headers }
      );
    }

    try {
      const authClient = getAnonAuthClient();
      const siteUrl = getPublicSiteUrl();
      const { error: otpError } = await authClient.auth.signInWithOtp({
        email: parsed.data.email,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent("/join?verified=1")}`,
        },
      });
      if (otpError) {
        logWarn("signup_magic_link_error", { status: otpError.status });
      }
    } catch (otpErr) {
      logError("signup_magic_link_exception", otpErr);
    }

    after(async () => {
      try {
        await syncUnsyncedMembers(25);
      } catch (syncErr) {
        logError("signup_background_sheet_sync_failed", syncErr);
      }
    });

    logInfo("signup_recorded", { policyVersion: siteContent.legal.policyVersion });

    return NextResponse.json(
      { ok: true, message: GENERIC_SUCCESS_MESSAGE },
      { status: 201, headers }
    );
  } catch (err) {
    logError("signup_unhandled_error", err);
    return NextResponse.json(
      { ok: false, message: "An unexpected error occurred. Please try again later." },
      { status: 500, headers }
    );
  }
}
