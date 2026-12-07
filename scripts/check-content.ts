import { siteContent } from "../content/site";

interface ValidationIssue {
  field: string;
  reason: string;
}

function isBlank(value: string | null | undefined): boolean {
  return !value || value.trim().length === 0;
}

function main() {
  const issues: ValidationIssue[] = [];

  if (isBlank(siteContent.domain.siteUrl)) {
    issues.push({ field: "domain.siteUrl", reason: "Production domain URL is empty." });
  } else if (!siteContent.domain.siteUrl.startsWith("https://")) {
    issues.push({ field: "domain.siteUrl", reason: "Production domain URL must use https://." });
  }

  if (isBlank(siteContent.domain.canonicalHost)) {
    issues.push({ field: "domain.canonicalHost", reason: "Canonical host is empty." });
  }

  if (isBlank(siteContent.brand.goldAccentHex)) {
    issues.push({
      field: "brand.goldAccentHex",
      reason: "Gold accent hex sampled from client Instagram posts is empty.",
    });
  } else if (!/^#[0-9A-Fa-f]{6}$/.test(siteContent.brand.goldAccentHex)) {
    issues.push({
      field: "brand.goldAccentHex",
      reason: "Gold accent hex must be a 6-digit hex color (for example #C8A96A).",
    });
  }

  if (isBlank(siteContent.contact.phoneDisplay)) {
    issues.push({ field: "contact.phoneDisplay", reason: "Phone display string is empty." });
  }
  if (isBlank(siteContent.contact.phoneE164)) {
    issues.push({ field: "contact.phoneE164", reason: "Phone E.164 number is empty." });
  }
  if (isBlank(siteContent.contact.whatsappE164)) {
    issues.push({ field: "contact.whatsappE164", reason: "WhatsApp E.164 number is empty." });
  }
  if (isBlank(siteContent.contact.email)) {
    issues.push({ field: "contact.email", reason: "Contact email is empty." });
  }
  if (isBlank(siteContent.contact.addressLine)) {
    issues.push({ field: "contact.addressLine", reason: "Rajkot studio address is empty." });
  }

  if (isBlank(siteContent.about.story)) {
    issues.push({ field: "about.story", reason: "Client-provided About text is empty." });
  }

  if (isBlank(siteContent.instructor.name)) {
    issues.push({ field: "instructor.name", reason: "Instructor full name is empty." });
  }
  if (isBlank(siteContent.instructor.bio)) {
    issues.push({ field: "instructor.bio", reason: "Instructor bio is empty." });
  }

  for (const offering of siteContent.classes) {
    if (isBlank(offering.duration)) {
      issues.push({
        field: `classes.${offering.id}.duration`,
        reason: `Class duration for ${offering.title} is empty.`,
      });
    }
    if (isBlank(offering.priceInr)) {
      issues.push({
        field: `classes.${offering.id}.priceInr`,
        reason: `Price for ${offering.title} is empty.`,
      });
    }
    if (offering.schedule.length === 0) {
      issues.push({
        field: `classes.${offering.id}.schedule`,
        reason: `Class timetable slots for ${offering.title} are empty.`,
      });
    }
  }

  if (isBlank(siteContent.legal.entityName)) {
    issues.push({ field: "legal.entityName", reason: "Legal entity name for DPDP/Terms is empty." });
  }
  if (isBlank(siteContent.legal.effectiveDate)) {
    issues.push({ field: "legal.effectiveDate", reason: "Legal effective date is empty." });
  }
  if (isBlank(siteContent.legal.retentionPeriod)) {
    issues.push({
      field: "legal.retentionPeriod",
      reason: "Data retention period for Privacy Policy is empty.",
    });
  }

  if (issues.length > 0) {
    console.error(
      `[prebuild] Build aborted: ${issues.length} required field(s) in content/site.ts are missing or invalid.`
    );
    for (const issue of issues) {
      console.error(`  - ${issue.field}: ${issue.reason}`);
    }
    process.exit(1);
  }

  console.log("[prebuild] All required fields in content/site.ts are populated.");
}

main();
