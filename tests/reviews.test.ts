import { describe, expect, it } from "vitest";
import { ApprovedReviewsBlock } from "../src/components/TargetReviewsSection";
import { reviewSubmissionSchema } from "../src/lib/validation/review";

describe("verified reviews validation and conditional rendering", () => {
  it("validates verified review payloads", () => {
    const valid = reviewSubmissionSchema.safeParse({
      targetType: "course",
      targetId: "self-healing-course",
      rating: 5,
      body: "Very calm sessions with clear instruction for daily practice.",
    });
    expect(valid.success).toBe(true);

    const tooShort = reviewSubmissionSchema.safeParse({
      targetType: "product",
      targetId: "yoga-mats",
      rating: 5,
      body: "Good",
    });
    expect(tooShort.success).toBe(false);

    const invalidRating = reviewSubmissionSchema.safeParse({
      targetType: "service",
      targetId: "womens-yoga",
      rating: 6,
      body: "Excellent guided sessions every morning.",
    });
    expect(invalidRating.success).toBe(false);
  });

  it("renders null cleanly when no approved reviews exist", () => {
    expect(
      ApprovedReviewsBlock({
        title: "Product Reviews",
        summary: { reviews: [], count: 0, averageRating: 0 },
      })
    ).toBeNull();
  });
});
