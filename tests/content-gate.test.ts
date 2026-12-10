import { describe, expect, it, vi } from "vitest";
import { siteContent } from "../content/site";
import { runContentGate, validateSiteContent } from "../scripts/check-content";

describe("content gate (scripts/check-content.ts)", () => {
  it("recognizes provided phone, WhatsApp, and email as populated", () => {
    const issues = validateSiteContent(siteContent);
    const contactFields = issues.map((i) => i.field);
    expect(contactFields).not.toContain("contact.phoneDisplay");
    expect(contactFields).not.toContain("contact.phoneE164");
    expect(contactFields).not.toContain("contact.whatsappE164");
    expect(contactFields).not.toContain("contact.email");
  });

  it("skips disabled classes such as unconfirmed Zumba", () => {
    const issues = validateSiteContent(siteContent);
    const zumbaIssues = issues.filter((i) => i.field.startsWith("classes.zumba."));
    expect(zumbaIssues).toHaveLength(0);
  });

  it("fails closed when ALLOW_PENDING_CONTENT is unset and passes with warnings when set to 1", () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const prodResult = runContentGate(siteContent, false);
    expect(prodResult.passed).toBe(false);
    expect(prodResult.issues.length).toBeGreaterThan(0);

    const stagingResult = runContentGate(siteContent, true);
    expect(stagingResult.passed).toBe(true);
    expect(stagingResult.issues.length).toBeGreaterThan(0);

    errSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it("enforces e-commerce legal and grievance fields when payments are enabled", () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const baseResult = validateSiteContent(siteContent, { paymentsEnabled: false });
    const paymentsResult = validateSiteContent(siteContent, { paymentsEnabled: true });

    const paymentFields = paymentsResult.map((i) => i.field);
    expect(paymentFields).toContain("legal.entityName");
    expect(paymentFields).toContain("contact.addressLine");
    expect(paymentFields).toContain("legal.grievanceContactName");
    expect(paymentFields).toContain("legal.cancellationAndRefundPolicy");
    expect(paymentsResult.length).toBeGreaterThan(baseResult.length);

    const prodWithPayments = runContentGate(siteContent, false, { paymentsEnabled: true });
    expect(prodWithPayments.passed).toBe(false);

    errSpy.mockRestore();
  });
});
