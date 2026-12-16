import { NextResponse } from "next/server";
import { z } from "zod";
import { logError } from "@/lib/logger";
import { isAllowlistedAdmin } from "@/lib/security/admin-auth";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type { EnquiryRow } from "@/lib/supabase/types";
import { ENQUIRY_STATUSES } from "@/lib/validation/enquiry";

export const dynamic = "force-dynamic";

const uuidSchema = z.string().uuid("Invalid enquiry identifier.");

const updateEnquirySchema = z
  .object({
    status: z.enum(ENQUIRY_STATUSES).optional(),
    notes: z.string().max(2000, "Notes must be 2000 characters or fewer.").optional(),
  })
  .refine((v) => v.status !== undefined || v.notes !== undefined, {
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
    if (!uuidSchema.safeParse(id).success) {
      return NextResponse.json(
        { ok: false, error: "Invalid enquiry identifier." },
        { status: 400, headers }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400, headers });
    }

    const parsed = updateEnquirySchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid payload." },
        { status: 400, headers }
      );
    }

    const patch: Record<string, unknown> = {};
    if (parsed.data.status !== undefined) patch.status = parsed.data.status;
    if (parsed.data.notes !== undefined) patch.notes = parsed.data.notes.trim();

    const service = getSupabaseServiceClient();
    const { data, error } = await service
      .from("enquiries")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      logError("admin_enquiry_patch_failed", error, { enquiryId: id });
      return NextResponse.json({ ok: false, error: "Database update failed." }, { status: 500, headers });
    }

    if (!data) {
      return NextResponse.json({ ok: false, error: "Enquiry not found." }, { status: 404, headers });
    }

    return NextResponse.json({ ok: true, enquiry: data as EnquiryRow }, { status: 200, headers });
  } catch (err) {
    logError("admin_enquiry_patch_unhandled", err);
    return NextResponse.json({ ok: false, error: "Update failed." }, { status: 500, headers });
  }
}
