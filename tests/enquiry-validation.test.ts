import { describe, expect, it } from "vitest";
import { enquirySchema } from "@/lib/validation/enquiry";

describe("enquiry validation schema", () => {
  it("accepts a standard online booking enquiry and normalizes Indian mobile", () => {
    const parsed = enquirySchema.safeParse({
      kind: "booking",
      targetType: "service",
      targetId: "womens-yoga",
      targetTitle: "Women's Yoga",
      fullName: "Asha Mehta",
      email: "  Asha@Example.COM ",
      phone: "98765 43210",
      mode: "Online",
      preferredDateText: "Morning weekdays",
      consent: true,
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.email).toBe("asha@example.com");
      expect(parsed.data.phone).toBe("+919876543210");
      expect(parsed.data.mode).toBe("Online");
    }
  });

  it("requires locality when Home mode is chosen", () => {
    const missingLocality = enquirySchema.safeParse({
      kind: "booking",
      fullName: "Asha Mehta",
      email: "asha@example.com",
      phone: "+919876543210",
      mode: "Home",
      locality: "",
      consent: true,
    });

    expect(missingLocality.success).toBe(false);

    const withLocality = enquirySchema.safeParse({
      kind: "booking",
      fullName: "Asha Mehta",
      email: "asha@example.com",
      phone: "+919876543210",
      mode: "Home",
      locality: "Kalawad Road, Rajkot",
      consent: true,
    });

    expect(withLocality.success).toBe(true);
  });

  it("requires companyName for corporate enquiries", () => {
    const missingCompany = enquirySchema.safeParse({
      kind: "corporate",
      fullName: "Rajesh Shah",
      email: "rajesh@example.com",
      phone: "9825012345",
      companyName: "",
      consent: true,
    });

    expect(missingCompany.success).toBe(false);

    const validCorporate = enquirySchema.safeParse({
      kind: "corporate",
      fullName: "Rajesh Shah",
      email: "rajesh@example.com",
      phone: "9825012345",
      companyName: "Rajkot Design Works",
      teamSize: "25",
      consent: true,
    });

    expect(validCorporate.success).toBe(true);
  });

  it("rejects invalid Indian numbers and unchecked consent", () => {
    const bad = enquirySchema.safeParse({
      kind: "general",
      fullName: "Kiran Patel",
      email: "kiran@example.com",
      phone: "1234567890",
      consent: false,
    });

    expect(bad.success).toBe(false);
  });
});
