import type { EmailOtpType } from "@supabase/supabase-js";
import { after, NextResponse } from "next/server";
import { logError, logInfo } from "@/lib/logger";
import { syncUnsyncedMembers } from "@/lib/sheets/sync";
import { getPublicSiteUrl } from "@/lib/site-config";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

function sanitizeNextPath(raw: string | null): string {
  if (!raw) return "/join?verified=1";
  if (raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }
  return "/join?verified=1";
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const nextPath = sanitizeNextPath(url.searchParams.get("next"));
  const siteUrl = getPublicSiteUrl();

  const headers = { "Cache-Control": "no-store, private, max-age=0" };

  try {
    const supabase = await getSupabaseServerClient();

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        logError("auth_callback_code_exchange_failed", error);
        return NextResponse.redirect(`${siteUrl}/join?error=verification`, { headers });
      }
    } else if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
      if (error) {
        logError("auth_callback_otp_verify_failed", error);
        return NextResponse.redirect(`${siteUrl}/join?error=verification`, { headers });
      }
    } else {
      return NextResponse.redirect(`${siteUrl}/join?error=missing_token`, { headers });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user?.email) {
      const service = getSupabaseServiceClient();
      const { error: updateErr } = await service
        .from("members")
        .update({
          email_verified_at: new Date().toISOString(),
          // Mark for background sheet update so Verified changes from "no" to "yes"
          sheet_synced_at: null,
        })
        .ilike("email", user.email)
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
    return NextResponse.redirect(`${siteUrl}/join?error=verification`, { headers });
  }
}
