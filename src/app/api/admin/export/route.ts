import { NextResponse } from "next/server";
import { logError } from "@/lib/logger";
import { isAllowlistedAdmin } from "@/lib/security/admin-auth";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type {
  EnquiryRow,
  MemberRow,
  OrderRow,
  ProfileRow,
  ReviewRow,
} from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const noStore = { "Cache-Control": "no-store, private, max-age=0" };

  try {
    if (!getSupabasePublicConfig()) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403, headers: noStore });
    }
    const supabase = await getSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !(await isAllowlistedAdmin(user.email))) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403, headers: noStore });
    }

    const MAX_EXPORT_ROWS = 5000;
    const service = getSupabaseServiceClient();
    const { data, error } = await service
      .from("members")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(MAX_EXPORT_ROWS);

    if (error) {
      logError("admin_export_query_failed", error);
      return NextResponse.json(
        { ok: false, error: "Export failed" },
        { status: 500, headers: noStore }
      );
    }

    const [{ data: enquiriesData }, { data: ordersData }, { data: reviewsData }, { data: profilesData }] =
      await Promise.all([
        service.from("enquiries").select("*").order("created_at", { ascending: false }).limit(MAX_EXPORT_ROWS),
        service.from("orders").select("*").order("created_at", { ascending: false }).limit(MAX_EXPORT_ROWS),
        service.from("reviews").select("*").order("created_at", { ascending: false }).limit(MAX_EXPORT_ROWS),
        service.from("profiles").select("*").order("created_at", { ascending: false }).limit(MAX_EXPORT_ROWS),
      ]);

    const { buildAdminExportWorkbookBuffer } = await import("@/lib/sheets/excel-export");
    const buffer = await buildAdminExportWorkbookBuffer({
      members: (data ?? []) as MemberRow[],
      enquiries: (enquiriesData ?? []) as EnquiryRow[],
      orders: (ordersData ?? []) as OrderRow[],
      reviews: (reviewsData ?? []) as ReviewRow[],
      profiles: (profilesData ?? []) as ProfileRow[],
    });
    const dateStamp = new Date().toISOString().slice(0, 10);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        ...noStore,
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="ojaswani-members-${dateStamp}.xlsx"`,
      },
    });
  } catch (err) {
    logError("admin_export_unhandled", err);
    return NextResponse.json(
      { ok: false, error: "Export failed" },
      { status: 500, headers: noStore }
    );
  }
}
