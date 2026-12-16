import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logError } from "@/lib/logger";
import { isAllowlistedAdmin } from "@/lib/security/admin-auth";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type { ReviewRow } from "@/lib/supabase/types";
import { REVIEW_STATUSES } from "@/lib/validation/review";

export const dynamic = "force-dynamic";

const uuidSchema = z.string().uuid("Invalid review identifier.");
const moderateReviewSchema = z.object({
  status: z.enum(REVIEW_STATUSES),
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
        { ok: false, error: "Invalid review identifier." },
        { status: 400, headers }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400, headers });
    }

    const parsed = moderateReviewSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid moderation status." },
        { status: 400, headers }
      );
    }

    const service = getSupabaseServiceClient();
    const { data, error } = await service
      .from("reviews")
      .update({ status: parsed.data.status })
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      logError("admin_review_patch_failed", error, { reviewId: id });
      return NextResponse.json({ ok: false, error: "Database update failed." }, { status: 500, headers });
    }

    if (!data) {
      return NextResponse.json({ ok: false, error: "Review not found." }, { status: 404, headers });
    }

    const review = data as ReviewRow;
    if (review.target_type === "course") {
      revalidatePath(`/courses/${review.target_id}`);
    } else if (review.target_type === "service") {
      revalidatePath("/services");
    } else if (review.target_type === "product") {
      revalidatePath("/shop");
    }

    return NextResponse.json({ ok: true, review }, { status: 200, headers });
  } catch (err) {
    logError("admin_review_patch_unhandled", err);
    return NextResponse.json({ ok: false, error: "Moderation failed." }, { status: 500, headers });
  }
}
