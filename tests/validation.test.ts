import { describe, expect, it } from "vitest";
import { normalizePhoneNumber, signupFormSchema } from "../src/lib/validation/signup";

describe("signupFormSchema and phone normalization", () => {
  it("normalizes Indian mobile numbers to E.164", () => {
    expect(normalizePhoneNumber("9876543210")).toBe("+919876543210");
    expect(normalizePhoneNumber("09876543210")).toBe("+919876543210");
    expect(normalizePhoneNumber("+91 98765 43210")).toBe("+919876543210");
    expect(normalizePhoneNumber("91-98765-43210")).toBe("+919876543210");
  });

  it("accepts valid signup input with +91 mobile starting 6 to 9", () => {
    const result = signupFormSchema.safeParse({
      fullName: "Asha Patel",
      email: "  ASHA@Example.COM ",
      phone: "+91 9876543210",
      consent: true,
      turnstileToken: "test-token",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("asha@example.com");
      expect(result.data.phone).toBe("+919876543210");
      expect(result.data.fullName).toBe("Asha Patel");
    }
  });

  it("rejects Indian mobile numbers not starting with 6 to 9", () => {
    for (const invalid of ["+915876543210", "+911234567890", "5123456789", "+91987654321"]) {
      const result = signupFormSchema.safeParse({
        fullName: "Asha Patel",
        email: "asha@example.com",
        phone: invalid,
        consent: true,
        turnstileToken: "test-token",
      });
      expect(result.success).toBe(false);
    }
  });

  it("rejects unchecked consent and missing Turnstile token", () => {
    const noConsent = signupFormSchema.safeParse({
      fullName: "Asha Patel",
      email: "asha@example.com",
      phone: "+919876543210",
      consent: false,
      turnstileToken: "test-token",
    });
    expect(noConsent.success).toBe(false);

    const noToken = signupFormSchema.safeParse({
      fullName: "Asha Patel",
      email: "asha@example.com",
      phone: "+919876543210",
      consent: true,
      turnstileToken: "",
    });
    expect(noToken.success).toBe(false);
  });
});
