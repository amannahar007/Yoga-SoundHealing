import { z } from "zod";

export const REVIEW_TARGET_TYPES = ["product", "course", "service"] as const;
export const REVIEW_STATUSES = ["pending", "approved", "rejected"] as const;

export const reviewSubmissionSchema = z.object({
  targetType: z.enum(REVIEW_TARGET_TYPES),
  targetId: z.string().trim().min(1).max(80),
  rating: z.number().int().min(1, "Please select a rating from 1 to 5.").max(5),
  body: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters in your review.")
    .max(1200, "Review must be 1200 characters or fewer.")
    .refine((val) => !/[<>]/.test(val), {
      message: "Review contains unsupported characters.",
    }),
});

export type ReviewSubmissionInput = z.infer<typeof reviewSubmissionSchema>;
