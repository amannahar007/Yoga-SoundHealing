import type { ApprovedReviewsSummary } from "@/lib/supabase/reviews";

interface ApprovedReviewsBlockProps {
  title?: string;
  summary: ApprovedReviewsSummary;
}

export function ApprovedReviewsBlock({
  title = "Verified Reviews",
  summary,
}: ApprovedReviewsBlockProps) {
  if (summary.count === 0 || summary.reviews.length === 0) {
    return null;
  }

  return (
    <section className="mt-14 border-t hairline pt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
            Community Feedback
          </p>
          <h2 className="mt-2 text-3xl font-medium">{title}</h2>
        </div>
        <p className="font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
          {summary.averageRating} / 5 ({summary.count}{" "}
          {summary.count === 1 ? "review" : "reviews"})
        </p>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        {summary.reviews.map((review) => (
          <blockquote
            key={review.id}
            className="flex flex-col justify-between rounded-2xl border hairline bg-[var(--cream-light)] p-6 shadow-[var(--shadow-card)]"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-ui text-xs uppercase tracking-[0.12em] text-[var(--green)]">
                  Rating: {review.rating} / 5
                </span>
                {review.verified ? (
                  <span className="rounded-full border hairline bg-[var(--cream)] px-2.5 py-0.5 font-ui text-[10px] uppercase tracking-[0.12em] text-[var(--green)]">
                    Verified
                  </span>
                ) : null}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[var(--green)]">{review.body}</p>
            </div>

            <footer className="mt-5 border-t hairline pt-3 font-ui text-xs uppercase tracking-[0.12em] text-[var(--green-muted)]">
              <span>{review.authorName}</span>
              {" , "}
              <span>
                {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(
                  new Date(review.createdAt)
                )}
              </span>
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}
