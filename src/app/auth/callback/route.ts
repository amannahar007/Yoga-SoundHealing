import type { EmailOtpType } from "@supabase/supabase-js";
import { after, NextResponse } from "next/server";
import { logError, logInfo } from "@/lib/logger";
import { sanitizeNextPath } from "@/lib/security/redirect";
import { escapeLikePattern } from "@/lib/security/sql-like";
import { syncUnsyncedMembers } from "@/lib/sheets/sync";
import { resolveRequestOrigin } from "@/lib/site-config";
import { syncUserProfileAndMemberLink } from "@/lib/supabase/profile";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const rawNext = url.searchParams.get("next");
  const nextPath = sanitizeNextPath(rawNext, "/account");
  const errorRedirectPath = nextPath.startsWith("/join")
    ? "/join?error=verification"
    : "/login?error=verification";
  const siteUrl = resolveRequestOrigin(request);

  const headers = { "Cache-Control": "no-store, private, max-age=0" };

  try {
    const supabase = await getSupabaseServerClient();

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        logError("auth_callback_code_exchange_failed", error);
        return NextResponse.redirect(`${siteUrl}${errorRedirectPath}`, { headers });
      }
    } else if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
      if (error) {
        logError("auth_callback_otp_verify_failed", error);
        return NextResponse.redirect(`${siteUrl}${errorRedirectPath}`, { headers });
      }
    } else {
      return NextResponse.redirect(
        `${siteUrl}${nextPath.startsWith("/join") ? "/join?error=missing_token" : "/login?error=missing_token"}`,
        { headers }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      await syncUserProfileAndMemberLink(user);
    }

    if (user?.email) {
      const service = getSupabaseServiceClient();
      const { error: updateErr } = await service
        .from("members")
        .update({
          email_verified_at: new Date().toISOString(),
          // Mark for background sheet update so Verified changes from "no" to "yes"
          sheet_synced_at: null,
        })
        .ilike("email", escapeLikePattern(user.email.trim().toLowerCase()))
        .is("email_verified_at", null);

      if (updateErr) {
        logError("auth_callback_member_verify_failed", updateErr);
      } else {
        logInfo("member_email_verified");
        after(async () => {
          try {
            await syncUnsyncedMembers(25);
          } catch (syncErr) {
            logError("auth_callback_sheet_sync_failed", syncErr);
          }
        });
      }
    }

    return NextResponse.redirect(`${siteUrl}${nextPath}`, { headers });
  } catch (err) {
    logError("auth_callback_unhandled", err);
    return NextResponse.redirect(`${siteUrl}${errorRedirectPath}`, { headers });
  }
}
