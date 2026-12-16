import { siteContent } from "@content/site";

export function formatClassWhatsAppMessage(
  classTitle: string,
  modes: ReadonlyArray<"Online" | "Offline"> = ["Online", "Offline"]
): string {
  const modeLabel = modes.length > 0 ? modes.join("/") : "Online/Offline";
  return `Hi, I would like to know more about ${classTitle} (${modeLabel}).`;
}

export function formatGeneralWhatsAppMessage(): string {
  return `Hi, I would like to know more about classes at ${siteContent.brand.name}.`;
}

export function formatAdminLeadReplyMessage(fullName: string, classTitle?: string | null): string {
  const firstName = fullName.trim().split(/\s+/)[0] || "there";
  if (classTitle) {
    return `Hi ${firstName}, thank you for registering for ${classTitle} at ${siteContent.brand.name}. How can we assist you with batch timings?`;
  }
  return `Hi ${firstName}, thank you for registering with ${siteContent.brand.name}. How can we assist you?`;
}

export function buildWhatsAppUrl(options?: {
  phoneE164?: string;
  message?: string;
  classTitle?: string;
  modes?: ReadonlyArray<"Online" | "Offline">;
}): string {
  const rawPhone = (options?.phoneE164 ?? siteContent.contact.whatsappE164).trim();
  const digits = rawPhone.replace(/[^0-9]/g, "");
  if (!digits) {
    return "";
  }

  const text =
    options?.message ??
    (options?.classTitle
      ? formatClassWhatsAppMessage(options.classTitle, options.modes)
      : formatGeneralWhatsAppMessage());

  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
