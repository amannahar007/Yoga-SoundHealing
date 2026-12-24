import { NextResponse } from "next/server";
import { logError } from "@/lib/logger";
import { safeEqual } from "@/lib/security/safe-compare";
import { syncUnsyncedMembers } from "@/lib/sheets/sync";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const headers = { "Cache-Control": "no-store, private, max-age=0" };
  const secret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get("authorization");

  if (!secret || !authHeader || !safeEqual(authHeader, `Bearer ${secret}`)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401, headers });
  }

  try {
    const result = await syncUnsyncedMembers(100);
    return NextResponse.json({ ok: true, ...result }, { status: 200, headers });
  } catch (err) {
    logError("cron_sync_sheets_failed", err);
    return NextResponse.json({ ok: false, error: "Sync failed" }, { status: 500, headers });
  }
}
