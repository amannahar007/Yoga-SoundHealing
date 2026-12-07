import { describe, expect, it, vi } from "vitest";
import { logError, logInfo } from "../src/lib/logger";

describe("PII-safe structured logger", () => {
  it("redacts emails, phone numbers, and personal fields", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    logError(
      "test_failure",
      new Error("Failed for asha@example.com with +919876543210"),
      {
        email: "asha@example.com",
        phone: "+919876543210",
        fullName: "Asha Patel",
        attempt: 1,
      }
    );

    expect(spy).toHaveBeenCalledTimes(1);
    const logged = spy.mock.calls[0]?.[0] as string;
    expect(logged).not.toContain("asha@example.com");
    expect(logged).not.toContain("+919876543210");
    expect(logged).not.toContain("Asha Patel");
    expect(logged).toContain("[redacted-email]");
    expect(logged).toContain("[redacted-phone]");
    expect(logged).toContain("[redacted]");
    spy.mockRestore();
  });

  it("scrubs 10-digit Indian numbers inside info messages", () => {
    const spy = vi.spyOn(console, "info").mockImplementation(() => {});
    logInfo("test_event", { note: "contact 9876543210" });
    const logged = spy.mock.calls[0]?.[0] as string;
    expect(logged).not.toContain("9876543210");
    spy.mockRestore();
  });
});
