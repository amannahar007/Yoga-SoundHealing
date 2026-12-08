import { z } from "zod";
import { getEnabledClasses } from "@content/site";

export const INDIAN_MOBILE_REGEX = /^\+91[6-9][0-9]{9}$/;
export const E164_REGEX = /^\+[1-9][0-9]{7,14}$/;

export const PREFERRED_MODES = ["Online", "Offline", "Either"] as const;
export const REGISTERING_FOR_OPTIONS = ["Myself", "My child"] as const;

export function normalizePhoneNumber(raw: string): string {
  const cleaned = raw.trim().replace(/[\s\-().]/g, "");
  if (!cleaned) return "";
  if (/^[6-9][0-9]{9}$/.test(cleaned)) {
    return `+91${cleaned}`;
  }
  if (/^0[6-9][0-9]{9}$/.test(cleaned)) {
    return `+91${cleaned.slice(1)}`;
  }
  if (/^91[6-9][0-9]{9}$/.test(cleaned)) {
    return `+${cleaned}`;
  }
  return cleaned;
}

export const signupFormSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(100, "Full name must be at most 100 characters.")
      .refine(
        (val) => !/[\u0000-\u001F\u007F]/.test(val),
        "Full name contains invalid characters."
      ),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address.")
      .max(254, "Email address is too long."),
    phone: z
      .string()
      .transform((val) => normalizePhoneNumber(val))
      .refine((val) => {
        if (val.startsWith("+91")) {
          return INDIAN_MOBILE_REGEX.test(val);
        }
        return E164_REGEX.test(val);
      }, "Please enter a valid 10-digit Indian mobile number starting with 6 to 9 (default +91) or an E.164 phone number."),
    interestedClass: z
      .string()
      .trim()
      .min(1, "Please select a class of interest.")
      .refine(
        (val) => getEnabledClasses().some((c) => c.id === val),
        "Please select a valid available class."
      ),
    preferredMode: z.enum(PREFERRED_MODES, {
      errorMap: () => ({ message: "Please choose your preferred mode." }),
    }),
    registeringFor: z.enum(REGISTERING_FOR_OPTIONS, {
      errorMap: () => ({ message: "Please indicate who you are registering." }),
    }),
    childName: z.string().trim().optional().default(""),
    childAge: z
      .union([z.number(), z.string(), z.undefined(), z.null()])
      .optional(),
    parentConsent: z.boolean().optional().default(false),
    waiverAccepted: z.literal(true, {
      errorMap: () => ({
        message: "Please confirm the health and safety acknowledgement to continue.",
      }),
    }),
    consent: z.literal(true, {
      errorMap: () => ({
        message: "You must accept the Privacy Policy and Terms of Service to continue.",
      }),
    }),
    turnstileToken: z.string().trim().min(1, "Please complete the verification check."),
  })
  .superRefine((data, ctx) => {
    if (data.registeringFor === "My child") {
      if (!data.childName || data.childName.length < 2 || data.childName.length > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["childName"],
          message: "Child's name must be between 2 and 100 characters.",
        });
      } else if (/[\u0000-\u001F\u007F]/.test(data.childName)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["childName"],
          message: "Child's name contains invalid characters.",
        });
      }

      const ageNum =
        typeof data.childAge === "number"
          ? data.childAge
          : typeof data.childAge === "string" && data.childAge.trim() !== ""
            ? Number(data.childAge.trim())
            : NaN;

      if (!Number.isInteger(ageNum) || ageNum < 3 || ageNum > 17) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["childAge"],
          message: "Please enter a valid child age between 3 and 17 years.",
        });
      }

      if (data.parentConsent !== true) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["parentConsent"],
          message: "Parental consent is required when registering a child.",
        });
      }
    }
  })
  .transform((data) => {
    if (data.registeringFor === "Myself") {
      return {
        ...data,
        childName: null as string | null,
        childAge: null as number | null,
        parentConsent: false,
      };
    }

    const parsedAge =
      typeof data.childAge === "number"
        ? data.childAge
        : Number(String(data.childAge ?? "").trim());

    return {
      ...data,
      childName: data.childName.trim(),
      childAge: parsedAge,
      parentConsent: true,
    };
  });

export type SignupFormInput = z.input<typeof signupFormSchema>;
export type SignupPayload = z.output<typeof signupFormSchema>;
