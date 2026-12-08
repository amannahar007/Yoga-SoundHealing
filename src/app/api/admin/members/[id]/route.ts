import { after, NextResponse } from "next/server";
import { z } from "zod";
import { logError } from "@/lib/logger";
import { isAllowlistedAdmin } from "@/lib/security/admin-auth";
import { syncUnsyncedMembers } from "@/lib/sheets/sync";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type { MemberRow } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

const LEAD_STATUSES = ["New", "Contacted", "Enrolled", "Not interested"] as const;

const memberIdSchema = z.string().uuid("Invalid member identifier.");

const updateMemberSchema = z
  .object({
    status: z.enum(LEAD_STATUSES).optional(),
    notes: z.string().max(2000, "Notes must be 2000 characters or fewer.").optional(),
  })
  .refine((value) => value.status !== undefined || value.notes !== undefined, {
    message: "Provide status or notes to update.",
  });

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

    const { id } = await context.params;
    const idCheck = memberIdSchema.safeParse(id);
    if (!idCheck.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid member identifier." },
        { status: 400, headers }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: "Invalid JSON body." },
        { status: 400, headers }
      );
    }

    const parsed = updateMemberSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Invalid update payload.",
        },
        { status: 400, headers }
      );
    }

    const updatePayload: Record<string, unknown> = {
      sheet_synced_at: null,
    };
    if (parsed.data.status !== undefined) {
      updatePayload.status = parsed.data.status;
    }
    if (parsed.data.notes !== undefined) {
      updatePayload.notes = parsed.data.notes;
    }

    const service = getSupabaseServiceClient();
    const { data, error } = await service
      .from("members")
      .update(updatePayload)
      .eq("id", idCheck.data)
      .select("*")
      .maybeSingle();

    if (error) {
      logError("admin_member_update_failed", error);
      return NextResponse.json(
        { ok: false, error: "Could not update member record." },
        { status: 500, headers }
      );
    }

    if (!data) {
      return NextResponse.json(
        { ok: false, error: "Member record not found." },
        { status: 404, headers }
      );
    }

    try {
      after(async () => {
        try {
          await syncUnsyncedMembers(25);
        } catch (syncError) {
          logError("admin_crm_sheet_sync_failed", syncError);
        }
      });
    } catch {
      // Safe fallback outside request lifecycle (e.g. unit tests)
    }

    return NextResponse.json(
      { ok: true, member: data as MemberRow },
      { status: 200, headers }
    );
  } catch (err) {
    logError("admin_member_patch_unexpected", err);
    return NextResponse.json(
      { ok: false, error: "Could not update member record." },
      { status: 500, headers }
    );
  }
}
