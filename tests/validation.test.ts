import { describe, expect, it } from "vitest";
import { normalizePhoneNumber, signupFormSchema } from "../src/lib/validation/signup";

const validBase = {
  fullName: "Asha Patel",
  email: "  ASHA@Example.COM ",
  phone: "+91 9876543210",
  interestedClass: "yoga-women",
  preferredMode: "Offline" as const,
  registeringFor: "Myself" as const,
  waiverAccepted: true as const,
  consent: true as const,
  turnstileToken: "test-token",
};

describe("signupFormSchema and phone normalization", () => {
  it("normalizes Indian mobile numbers to E.164", () => {
    expect(normalizePhoneNumber("9876543210")).toBe("+919876543210");
    expect(normalizePhoneNumber("09876543210")).toBe("+919876543210");
    expect(normalizePhoneNumber("+91 98765 43210")).toBe("+919876543210");
    expect(normalizePhoneNumber("91-98765-43210")).toBe("+919876543210");
  });

  it("accepts valid self signup with +91 mobile starting 6 to 9", () => {
    const result = signupFormSchema.safeParse(validBase);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("asha@example.com");
      expect(result.data.phone).toBe("+919876543210");
      expect(result.data.fullName).toBe("Asha Patel");
      expect(result.data.childName).toBeNull();
      expect(result.data.childAge).toBeNull();
      expect(result.data.parentConsent).toBe(false);
    }
  });

  it("requires child details and parental consent when registering a child", () => {
    const missingChild = signupFormSchema.safeParse({
      ...validBase,
      interestedClass: "yoga-kids",
      registeringFor: "My child",
    });
    expect(missingChild.success).toBe(false);

    const invalidAge = signupFormSchema.safeParse({
      ...validBase,
      interestedClass: "yoga-kids",
      registeringFor: "My child",
      childName: "Aarav Patel",
      childAge: "19",
      parentConsent: true,
    });
    expect(invalidAge.success).toBe(false);

    const validChild = signupFormSchema.safeParse({
      ...validBase,
      interestedClass: "yoga-kids",
      registeringFor: "My child",
      childName: "Aarav Patel",
      childAge: "9",
      parentConsent: true,
    });
    expect(validChild.success).toBe(true);
    if (validChild.success) {
      expect(validChild.data.childName).toBe("Aarav Patel");
      expect(validChild.data.childAge).toBe(9);
      expect(validChild.data.parentConsent).toBe(true);
    }
  });

  it("rejects disabled classes such as unconfirmed Zumba", () => {
    const disabledClass = signupFormSchema.safeParse({
      ...validBase,
      interestedClass: "zumba",
    });
    expect(disabledClass.success).toBe(false);
  });

  it("rejects Indian mobile numbers not starting with 6 to 9", () => {
    for (const invalid of ["+915876543210", "+911234567890", "5123456789", "+91987654321"]) {
      const result = signupFormSchema.safeParse({
        ...validBase,
        phone: invalid,
      });
      expect(result.success).toBe(false);
    }
  });

  it("rejects missing waiver, unchecked consent, and missing Turnstile token", () => {
    expect(
      signupFormSchema.safeParse({ ...validBase, waiverAccepted: false }).success
    ).toBe(false);
    expect(signupFormSchema.safeParse({ ...validBase, consent: false }).success).toBe(false);
    expect(
      signupFormSchema.safeParse({ ...validBase, turnstileToken: "" }).success
    ).toBe(false);
  });
});
