import { z } from "zod";

export const INDIAN_MOBILE_REGEX = /^\+91[6-9][0-9]{9}$/;
export const E164_REGEX = /^\+[1-9][0-9]{7,14}$/;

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

export const signupFormSchema = z.object({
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
  consent: z.literal(true, {
    errorMap: () => ({
      message: "You must accept the Privacy Policy and Terms of Service to continue.",
    }),
  }),
  turnstileToken: z.string().trim().min(1, "Please complete the verification check."),
});

export type SignupFormInput = z.input<typeof signupFormSchema>;
export type SignupPayload = z.output<typeof signupFormSchema>;
