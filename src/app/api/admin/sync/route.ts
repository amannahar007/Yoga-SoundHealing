import { NextResponse } from "next/server";
import { logError } from "@/lib/logger";
import { isAllowlistedAdmin } from "@/lib/security/admin-auth";
import { syncUnsyncedMembers } from "@/lib/sheets/sync";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST() {
  const headers = { "Cache-Control": "no-store, private, max-age=0" };

  try {
    if (!getSupabasePublicConfig()) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403, headers });
    }
    const supabase = await getSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !(await isAllowlistedAdmin(user.email))) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403, headers });
    }

    const result = await syncUnsyncedMembers(100);
    return NextResponse.json({ ok: true, ...result }, { status: 200, headers });
  } catch (err) {
    logError("admin_manual_sync_failed", err);
    return NextResponse.json({ ok: false, error: "Sync failed" }, { status: 500, headers });
  }
}
