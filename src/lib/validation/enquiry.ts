import { z } from "zod";
import { E164_REGEX, INDIAN_MOBILE_REGEX, normalizePhoneNumber } from "@/lib/validation/signup";

export const ENQUIRY_KINDS = [
  "booking",
  "corporate",
  "retreat",
  "course",
  "product",
  "general",
] as const;

export const ENQUIRY_MODES = ["Online", "Offline", "Home"] as const;

export const ENQUIRY_STATUSES = [
  "new",
  "contacted",
  "enrolled",
  "attended",
  "not_interested",
] as const;

export const enquirySchema = z
  .object({
    kind: z.enum(ENQUIRY_KINDS),
    targetType: z.string().trim().max(40).optional().default(""),
    targetId: z.string().trim().max(80).optional().default(""),
    targetTitle: z.string().trim().max(140).optional().default(""),
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(100, "Full name must be 100 characters or fewer.")
      .refine((value) => !/[\r\n<>]/.test(value), {
        message: "Full name contains unsupported characters.",
      }),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address.")
      .max(254, "Email address is too long."),
    phone: z
      .string()
      .trim()
      .transform(normalizePhoneNumber)
      .refine(
        (normalized) =>
          normalized.startsWith("+91")
            ? INDIAN_MOBILE_REGEX.test(normalized)
            : E164_REGEX.test(normalized),
        {
          message:
            "Please enter a valid 10-digit Indian mobile number starting with 6 to 9, or a valid country code.",
        }
      ),
    mode: z.union([z.enum(ENQUIRY_MODES), z.literal("")]).optional().default(""),
    preferredDateText: z.string().trim().max(120).optional().default(""),
    locality: z.string().trim().max(120).optional().default(""),
    companyName: z.string().trim().max(120).optional().default(""),
    teamSize: z.string().trim().max(60).optional().default(""),
    message: z.string().trim().max(1000).optional().default(""),
    consent: z.boolean().refine((value) => value === true, {
      message: "Please accept the Privacy Policy and Terms to submit your enquiry.",
    }),
    turnstileToken: z.string().trim().optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.mode === "Home" && data.locality.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["locality"],
        message: "Please enter your area or locality in Rajkot (do not share your full street address yet).",
      });
    }

    if (data.kind === "corporate" && data.companyName.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["companyName"],
        message: "Please enter your organisation or company name.",
      });
    }
  });

export type EnquiryInput = z.input<typeof enquirySchema>;
export type ValidatedEnquiry = z.output<typeof enquirySchema>;
