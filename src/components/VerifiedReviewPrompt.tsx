"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import type { ReviewTargetType } from "@/lib/supabase/types";
import { reviewSubmissionSchema } from "@/lib/validation/review";

interface VerifiedReviewPromptProps {
  targetType: ReviewTargetType;
  targetId: string;
  targetTitle?: string;
}

export function VerifiedReviewPrompt({
  targetType,
  targetId,
  targetTitle,
}: VerifiedReviewPromptProps) {
  const { user } = useAuth();
  const [eligible, setEligible] = useState(false);
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!user) {
      setEligible(false);
      return;
    }

    fetch(
      `/api/reviews?targetType=${encodeURIComponent(targetType)}&targetId=${encodeURIComponent(targetId)}`
    )
      .then((res) => res.json())
      .then((data: { ok?: boolean; eligible?: boolean }) => {
        if (!cancelled && data.ok) {
          setEligible(Boolean(data.eligible));
        }
      })
      .catch(() => {
        if (!cancelled) setEligible(false);
      });

    return () => {
      cancelled = true;
    };
  }, [targetId, targetType, user]);

  if (!user || (!eligible && !submittedMessage)) {
    return null;
  }

  if (submittedMessage) {
    return (
      <section className="mt-10 rounded-2xl border hairline bg-[var(--cream-light)] p-6 shadow-[var(--shadow-card)]">
        <p className="font-ui text-xs uppercase tracking-[0.14em] text-[var(--green-muted)]">
          Review Submitted
        </p>
        <p className="mt-2 text-sm text-[var(--green)]">{submittedMessage}</p>
      </section>
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage(null);

    const parsed = reviewSubmissionSchema.safeParse({
      targetType,
      targetId,
      rating,
      body,
    });
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? "Please review your feedback text.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const result = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !result.ok) {
        setErrorMessage(result.message ?? "Could not submit review.");
        return;
      }

      setEligible(false);
      setSubmittedMessage(
        result.message ?? "Thank you. Your review has been submitted for moderation."
      );
    } catch {
      setErrorMessage("Network error while submitting your review.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-10 rounded-[3px] border hairline bg-[var(--cream-light)] p-6">
      <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
        Verified Feedback
      </p>
      <h2 className="mt-2 text-2xl font-medium">
        Leave a Review{targetTitle ? ` for ${targetTitle}` : ""}
      </h2>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor={`review-rating-${targetId}`}
            className="block font-ui text-xs uppercase tracking-[0.14em]"
          >
            Rating (1 to 5)
          </label>
          <select
            id={`review-rating-${targetId}`}
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="control-input mt-1.5 max-w-[12rem]"
          >
            <option value={5}>5 out of 5</option>
            <option value={4}>4 out of 5</option>
            <option value={3}>3 out of 5</option>
            <option value={2}>2 out of 5</option>
            <option value={1}>1 out of 5</option>
          </select>
        </div>

        <div>
          <label
            htmlFor={`review-body-${targetId}`}
            className="block font-ui text-xs uppercase tracking-[0.14em]"
          >
            Your Experience
          </label>
          <textarea
            id={`review-body-${targetId}`}
            rows={4}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="control-input mt-1.5 min-h-[6rem]"
          />
        </div>

        {errorMessage ? (
          <p role="alert" className="text-sm text-[var(--error)]">
            {errorMessage}
          </p>
        ) : null}

        <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-60">
          {submitting ? "Submitting Review..." : "Submit Verified Review"}
        </button>
      </form>
    </section>
  );
}
