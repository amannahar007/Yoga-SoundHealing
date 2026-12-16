import { resolveServiceOrLegacy } from "@content/site";
import { getSupabasePublicConfig, getSupabaseServiceConfig } from "@/lib/supabase/config";
import { unstable_cache } from "next/cache";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type { ReviewRow, ReviewTargetType } from "@/lib/supabase/types";

export interface PublicReviewItem {
  id: string;
  authorName: string;
  rating: number;
  body: string;
  verified: boolean;
  createdAt: string;
}

export interface ApprovedReviewsSummary {
  reviews: PublicReviewItem[];
  count: number;
  averageRating: number;
}

const REVIEWS_QUERY_TIMEOUT_MS = 2000;

export async function getApprovedReviewsSummary(
  targetType: ReviewTargetType,
  targetId: string
): Promise<ApprovedReviewsSummary> {
  const empty: ApprovedReviewsSummary = { reviews: [], count: 0, averageRating: 0 };

  const runWithTimeout = (): Promise<ApprovedReviewsSummary> =>
    Promise.race([
      fetchApprovedReviewsSummaryRaw(targetType, targetId),
      new Promise<ApprovedReviewsSummary>((resolve) => {
        setTimeout(() => resolve(empty), REVIEWS_QUERY_TIMEOUT_MS);
      }),
    ]);

  if (typeof process !== "undefined" && process.env.NEXT_RUNTIME) {
    const cached = unstable_cache(
      () => runWithTimeout(),
      ["approved-reviews-summary", targetType, targetId],
      { revalidate: 60 }
    );
    return cached();
  }

  return runWithTimeout();
}

async function fetchApprovedReviewsSummaryRaw(
  targetType: ReviewTargetType,
  targetId: string
): Promise<ApprovedReviewsSummary> {
  if (!getSupabasePublicConfig() || !getSupabaseServiceConfig()) {
    return { reviews: [], count: 0, averageRating: 0 };
  }

  try {
    const service = getSupabaseServiceClient();
    const { data, error } = await service
      .from("reviews")
      .select("id, author_name, rating, body, verified, created_at")
      .eq("target_type", targetType)
      .eq("target_id", targetId)
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error || !data || data.length === 0) {
      return { reviews: [], count: 0, averageRating: 0 };
    }

    const rows = data as Array<
      Pick<ReviewRow, "id" | "author_name" | "rating" | "body" | "verified" | "created_at">
    >;
    const reviews: PublicReviewItem[] = rows.map((row) => ({
      id: row.id,
      authorName: row.author_name,
      rating: row.rating,
      body: row.body,
      verified: row.verified,
      createdAt: row.created_at,
    }));

    const total = reviews.reduce((acc, item) => acc + item.rating, 0);
    const averageRating = Number((total / reviews.length).toFixed(2));

    return {
      reviews,
      count: reviews.length,
      averageRating,
    };
  } catch {
    return { reviews: [], count: 0, averageRating: 0 };
  }
}

export async function checkUserReviewEligibility(
  userId: string,
  targetType: ReviewTargetType,
  targetId: string
): Promise<{
  eligible: boolean;
  verified: boolean;
  alreadyReviewed: boolean;
  reason?: string;
}> {
  if (!getSupabasePublicConfig() || !getSupabaseServiceConfig()) {
    return { eligible: false, verified: false, alreadyReviewed: false, reason: "Service unavailable." };
  }

  const service = getSupabaseServiceClient();

  const { data: existingReview } = await service
    .from("reviews")
    .select("id")
    .eq("user_id", userId)
    .eq("target_type", targetType)
    .eq("target_id", targetId)
    .maybeSingle();

  if (existingReview) {
    return {
      eligible: false,
      verified: false,
      alreadyReviewed: true,
      reason: "You have already submitted a review for this item.",
    };
  }

  if (targetType === "product") {
    const { data: paidOrders } = await service
      .from("orders")
      .select("id")
      .eq("user_id", userId)
      .eq("status", "paid");

    const paidIds = new Set((paidOrders ?? []).map((o) => String(o.id)));
    if (paidIds.size === 0) {
      return {
        eligible: false,
        verified: false,
        alreadyReviewed: false,
        reason: "Verified reviews for products require a completed purchase.",
      };
    }

    const { data: matchingItems } = await service
      .from("order_items")
      .select("order_id")
      .eq("user_id", userId)
      .eq("target_type", "product")
      .eq("target_id", targetId);

    const hasPaidMatch = (matchingItems ?? []).some((item) => paidIds.has(String(item.order_id)));
    if (!hasPaidMatch) {
      return {
        eligible: false,
        verified: false,
        alreadyReviewed: false,
        reason: "Verified reviews for products require a completed purchase.",
      };
    }
    return { eligible: true, verified: true, alreadyReviewed: false };
  }

  // Courses & Services: check enquiries marked 'enrolled' or 'attended'
  const { data: matchingEnquiries } = await service
    .from("enquiries")
    .select("id, status, target_id")
    .eq("user_id", userId)
    .in("status", ["enrolled", "attended"]);

  const candidateIds = new Set([targetId]);
  if (targetType === "service") {
    const svc = resolveServiceOrLegacy(targetId);
    if (svc) {
      candidateIds.add(svc.slug);
      svc.legacyClassIds?.forEach((legacyId) => candidateIds.add(legacyId));
    }
  }

  const enquiryMatch = (matchingEnquiries ?? []).some(
    (row) => row.target_id && candidateIds.has(String(row.target_id))
  );

  if (enquiryMatch) {
    return { eligible: true, verified: true, alreadyReviewed: false };
  }

  if (targetType === "service") {
    const { data: memberMatches } = await service
      .from("members")
      .select("id, interested_class, status")
      .eq("user_id", userId)
      .eq("status", "Enrolled");

    const memberMatch = (memberMatches ?? []).some(
      (row) => row.interested_class && candidateIds.has(String(row.interested_class))
    );
    if (memberMatch) {
      return { eligible: true, verified: true, alreadyReviewed: false };
    }
  }

  return {
    eligible: false,
    verified: false,
    alreadyReviewed: false,
    reason: "Reviews unlock after the studio marks your enrolment or attendance.",
  };
}
