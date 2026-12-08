import { describe, expect, it } from "vitest";
import {
  buildWhatsAppUrl,
  formatAdminLeadReplyMessage,
  formatClassWhatsAppMessage,
  formatGeneralWhatsAppMessage,
} from "../src/lib/whatsapp";

describe("WhatsApp link helper", () => {
  it("formats class-specific enquiry message and encodes wa.me URL", () => {
    const msg = formatClassWhatsAppMessage("Yoga for Women", ["Online", "Offline"]);
    expect(msg).toBe("Hi, I would like to know more about Yoga for Women (Online/Offline).");

    const url = buildWhatsAppUrl({
      phoneE164: "+917202857427",
      classTitle: "Yoga for Women",
      modes: ["Online", "Offline"],
    });
    expect(url).toBe(
      `https://wa.me/917202857427?text=${encodeURIComponent(
        "Hi, I would like to know more about Yoga for Women (Online/Offline)."
      )}`
    );
  });

  it("uses verified studio WhatsApp number by default for general enquiries", () => {
    const url = buildWhatsAppUrl();
    expect(url.startsWith("https://wa.me/917202857427?text=")).toBe(true);
    expect(decodeURIComponent(url.split("?text=")[1] ?? "")).toBe(
      formatGeneralWhatsAppMessage()
    );
  });

  it("formats admin lead quick reply using first name and class title", () => {
    expect(formatAdminLeadReplyMessage("Priya Sharma", "Sound Healing")).toContain("Hi Priya,");
    expect(formatAdminLeadReplyMessage("Priya Sharma", "Sound Healing")).toContain("Sound Healing");
  });
});
