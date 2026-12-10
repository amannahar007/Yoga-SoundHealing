import { after, NextResponse } from "next/server";
import { siteContent } from "@content/site";
import { logError, logInfo, logWarn } from "@/lib/logger";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { syncEnquiryToGoogleSheet } from "@/lib/sheets/sync";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type { EnquiryRow } from "@/lib/supabase/types";
import { enquirySchema } from "@/lib/validation/enquiry";

export const dynamic = "force-dynamic";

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

  const parsed = enquirySchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      { ok: false, message: "Please check the highlighted fields.", errors: fieldErrors },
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
      logWarn("enquiry_turnstile_failed", { codes: turnstile.errorCodes ?? [] });
      return NextResponse.json(
        { ok: false, message: "Verification failed. Please reload the check and try again." },
        { status: 400, headers }
      );
    }

    const ipLimit = await enforceRateLimit("enquiry-ip", clientIp, 12, 900);
    if (!ipLimit.allowed) {
      logWarn("enquiry_ip_rate_limited");
      return NextResponse.json(
        { ok: false, message: "Too many enquiries. Please wait a few minutes before trying again." },
        { status: 429, headers }
      );
    }

    const emailLimit = await enforceRateLimit("enquiry-email", parsed.data.email, 6, 900);
    if (!emailLimit.allowed) {
      logWarn("enquiry_email_rate_limited");
      return NextResponse.json(
        { ok: false, message: "Too many enquiries from this address. Please reach out on WhatsApp." },
        { status: 429, headers }
      );
    }

    let signedInUserId: string | null = null;
    if (getSupabasePublicConfig()) {
      try {
        const supabase = await getSupabaseServerClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        signedInUserId = user?.id ?? null;
      } catch {
        signedInUserId = null;
      }
    }

    const service = getSupabaseServiceClient();
    const { data: inserted, error: insertError } = await service
      .from("enquiries")
      .insert({
        user_id: signedInUserId,
        kind: parsed.data.kind,
        target_type: parsed.data.targetType || null,
        target_id: parsed.data.targetId || null,
        target_title: parsed.data.targetTitle || "",
        full_name: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone,
        mode: parsed.data.mode || null,
        preferred_date_text: parsed.data.preferredDateText || "",
        locality: parsed.data.mode === "Home" ? parsed.data.locality : "",
        company_name: parsed.data.companyName || "",
        team_size: parsed.data.teamSize || "",
        message: parsed.data.message || "",
        status: "new",
        consent_at: new Date().toISOString(),
        consent_policy_version: siteContent.legal.policyVersion,
      })
      .select("*")
      .single();

    if (insertError || !inserted) {
      logError("enquiry_insert_failed", insertError ?? new Error("Missing inserted enquiry"), {
        code: insertError?.code,
      });
      return NextResponse.json(
        { ok: false, message: "Could not save your enquiry right now. Please try WhatsApp instead." },
        { status: 500, headers }
      );
    }

    const row = inserted as EnquiryRow;
    logInfo("enquiry_created", {
      enquiryId: row.id,
      kind: row.kind,
      hasTarget: Boolean(row.target_id),
    });

    after(async () => {
      await syncEnquiryToGoogleSheet(row);
    });

    return NextResponse.json(
      {
        ok: true,
        id: row.id,
        message:
          "Thank you. Your enquiry has been received. Our team will respond shortly, or you can message us directly on WhatsApp.",
      },
      { status: 201, headers }
    );
  } catch (err) {
    logError("enquiry_route_unhandled", err);
    return NextResponse.json(
      { ok: false, message: "Could not process your enquiry right now. Please try again." },
      { status: 500, headers }
    );
  }
}
