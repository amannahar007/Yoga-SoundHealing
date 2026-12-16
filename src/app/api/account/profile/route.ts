import { NextResponse } from "next/server";
import { z } from "zod";
import { siteContent } from "@content/site";
import { logError } from "@/lib/logger";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type { ProfileRow } from "@/lib/supabase/types";
import { E164_REGEX, INDIAN_MOBILE_REGEX, normalizePhoneNumber } from "@/lib/validation/signup";

export const dynamic = "force-dynamic";

const profileUpdateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name must be at most 100 characters.")
    .refine((val) => !/[\u0000-\u001F\u007F]/.test(val), "Invalid characters in name."),
  contactPhone: z
    .string()
    .optional()
    .transform((v) => (v ? normalizePhoneNumber(v) : ""))
    .refine((val) => {
      if (!val) return true;
      if (val.startsWith("+91")) return INDIAN_MOBILE_REGEX.test(val);
      return E164_REGEX.test(val);
    }, "Please enter a valid 10-digit Indian mobile number starting 6 to 9 or E.164 number."),
  contactEmail: z
    .string()
    .optional()
    .transform((v) => (v ? v.trim().toLowerCase() : ""))
    .refine(
      (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Please enter a valid email address."
    ),
  consent: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  const headers = { "Cache-Control": "no-store, private, max-age=0" };

  try {
    if (!getSupabasePublicConfig()) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401, headers });
    }

    const supabase = await getSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401, headers });
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, message: "Invalid JSON payload." },
        { status: 400, headers }
      );
    }

    const parsed = profileUpdateSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input." },
        { status: 400, headers }
      );
    }

    const service = getSupabaseServiceClient();
    const { data: existing } = await service
      .from("profiles")
      .select("consent_at, email, phone")
      .eq("id", user.id)
      .maybeSingle();

    const needsConsent = !existing?.consent_at;
    if (needsConsent && parsed.data.consent !== true) {
      return NextResponse.json(
        {
          ok: false,
          message: "Please confirm the Privacy Policy and Terms of Service to complete setup.",
        },
        { status: 400, headers }
      );
    }

    const nowIso = new Date().toISOString();
    const updatePayload: Record<string, unknown> = {
      full_name: parsed.data.fullName,
      onboarding_completed_at: nowIso,
    };

    if (parsed.data.consent === true && !existing?.consent_at) {
      updatePayload.consent_at = nowIso;
      updatePayload.consent_policy_version = siteContent.legal.policyVersion;
    }

    // Only fill unverified profile contact fields if user doesn't already have auth-verified email/phone
    if (parsed.data.contactPhone && !user.phone) {
      updatePayload.phone = parsed.data.contactPhone;
    }
    if (parsed.data.contactEmail && !user.email) {
      updatePayload.email = parsed.data.contactEmail;
    }

    const { data, error } = await service
      .from("profiles")
      .update(updatePayload)
      .eq("id", user.id)
      .select("*")
      .maybeSingle();

    if (error) {
      if (error.code === "23505") {
        // Never leak which account owns a conflicting email or phone
        return NextResponse.json(
          {
            ok: false,
            message: "That contact detail could not be linked to this account right now.",
          },
          { status: 409, headers }
        );
      }
      logError("account_profile_update_failed", error, { code: error.code });
      return NextResponse.json(
        { ok: false, message: "Could not save profile details." },
        { status: 500, headers }
      );
    }

    return NextResponse.json(
      { ok: true, profile: data as ProfileRow },
      { status: 200, headers }
    );
  } catch (err) {
    logError("account_profile_patch_unhandled", err);
    return NextResponse.json(
      { ok: false, message: "Could not update profile." },
      { status: 500, headers }
    );
  }
}
