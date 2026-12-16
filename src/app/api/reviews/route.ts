import { NextResponse } from "next/server";
import { logError, logInfo } from "@/lib/logger";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { checkUserReviewEligibility } from "@/lib/supabase/reviews";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type { ReviewTargetType } from "@/lib/supabase/types";
import { REVIEW_TARGET_TYPES, reviewSubmissionSchema } from "@/lib/validation/review";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const noStore = { "Cache-Control": "no-store, private, max-age=0" };
  const url = new URL(request.url);
  const targetType = url.searchParams.get("targetType") ?? "";
  const targetId = url.searchParams.get("targetId") ?? "";

  if (
    !REVIEW_TARGET_TYPES.includes(targetType as ReviewTargetType) ||
    !targetId.trim()
  ) {
    return NextResponse.json({ ok: false, message: "Invalid target." }, { status: 400, headers: noStore });
  }

  if (!getSupabasePublicConfig()) {
    return NextResponse.json(
      { ok: true, eligible: false, alreadyReviewed: false },
      { status: 200, headers: noStore }
    );
  }

  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { ok: true, eligible: false, alreadyReviewed: false },
      { status: 200, headers: noStore }
    );
  }

  const status = await checkUserReviewEligibility(
    user.id,
    targetType as ReviewTargetType,
    targetId.trim()
  );

  return NextResponse.json(
    {
      ok: true,
      eligible: status.eligible,
      alreadyReviewed: status.alreadyReviewed,
    },
    { status: 200, headers: noStore }
  );
}

export async function POST(request: Request) {
  const noStore = { "Cache-Control": "no-store, private, max-age=0" };

  if (!getSupabasePublicConfig()) {
    return NextResponse.json({ ok: false, message: "Service unavailable." }, { status: 503, headers: noStore });
  }

  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ ok: false, message: "Please sign in first." }, { status: 401, headers: noStore });
  }

  const limit = await enforceRateLimit("review-submit", user.id, 10, 3600);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, message: "Too many review attempts. Please try again later." },
      { status: 429, headers: noStore }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid payload." }, { status: 400, headers: noStore });
  }

  const parsed = reviewSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid review." },
      { status: 400, headers: noStore }
    );
  }

  const eligibility = await checkUserReviewEligibility(
    user.id,
    parsed.data.targetType,
    parsed.data.targetId
  );

  if (eligibility.alreadyReviewed) {
    return NextResponse.json(
      { ok: false, message: eligibility.reason ?? "Already reviewed." },
      { status: 409, headers: noStore }
    );
  }

  if (!eligibility.eligible) {
    return NextResponse.json(
      { ok: false, message: eligibility.reason ?? "You are not eligible to review this item yet." },
      { status: 403, headers: noStore }
    );
  }

  const service = getSupabaseServiceClient();
  const { data: profile } = await service
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  const rawName = (profile?.full_name as string | undefined)?.trim() ?? "";
  const safeAuthorName = rawName.length >= 2 ? rawName : "Studio Member";

  const { data: inserted, error: insertErr } = await service
    .from("reviews")
    .insert({
      user_id: user.id,
      author_name: safeAuthorName,
      target_type: parsed.data.targetType,
      target_id: parsed.data.targetId,
      rating: parsed.data.rating,
      body: parsed.data.body,
      status: "pending",
      verified: eligibility.verified,
    })
    .select("id")
    .single();

  if (insertErr || !inserted) {
    logError("review_insert_failed", insertErr ?? new Error("Missing inserted review"), {
      code: insertErr?.code,
    });
    return NextResponse.json(
      { ok: false, message: "Could not save review right now." },
      { status: 500, headers: noStore }
    );
  }

  logInfo("review_submitted_pending", {
    reviewId: inserted.id,
    targetType: parsed.data.targetType,
    targetId: parsed.data.targetId,
  });

  return NextResponse.json(
    {
      ok: true,
      message: "Thank you. Your review has been submitted for moderation.",
    },
    { status: 201, headers: noStore }
  );
}
