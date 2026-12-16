import { siteContent, type SiteContent } from "../content/site";

export interface ValidationIssue {
  field: string;
  reason: string;
}

function isBlank(value: string | null | undefined): boolean {
  return !value || value.trim().length === 0;
}

export interface ValidateSiteContentOptions {
  paymentsEnabled?: boolean;
}

export function validateSiteContent(
  content: SiteContent = siteContent,
  options: ValidateSiteContentOptions = {}
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const paymentsEnabled =
    options.paymentsEnabled ?? process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "1";

  if (isBlank(content.domain.siteUrl)) {
    issues.push({ field: "domain.siteUrl", reason: "Production domain URL is empty." });
  } else if (!content.domain.siteUrl.startsWith("https://")) {
    issues.push({ field: "domain.siteUrl", reason: "Production domain URL must use https://." });
  }

  if (isBlank(content.domain.canonicalHost)) {
    issues.push({ field: "domain.canonicalHost", reason: "Canonical host is empty." });
  }

  if (isBlank(content.brand.goldAccentHex)) {
    issues.push({
      field: "brand.goldAccentHex",
      reason: "Gold accent hex sampled from client Instagram posts is empty.",
    });
  } else if (!/^#[0-9A-Fa-f]{6}$/.test(content.brand.goldAccentHex)) {
    issues.push({
      field: "brand.goldAccentHex",
      reason: "Gold accent hex must be a 6-digit hex color (for example #C8A96A).",
    });
  }

  if (isBlank(content.contact.phoneDisplay)) {
    issues.push({ field: "contact.phoneDisplay", reason: "Phone display string is empty." });
  }
  if (isBlank(content.contact.phoneE164)) {
    issues.push({ field: "contact.phoneE164", reason: "Phone E.164 number is empty." });
  }
  if (isBlank(content.contact.whatsappE164)) {
    issues.push({ field: "contact.whatsappE164", reason: "WhatsApp E.164 number is empty." });
  }
  if (isBlank(content.contact.email)) {
    issues.push({ field: "contact.email", reason: "Contact email is empty." });
  }
  if (isBlank(content.contact.addressLine)) {
    issues.push({ field: "contact.addressLine", reason: "Rajkot studio address is empty." });
  }

  if (isBlank(content.about.story)) {
    issues.push({ field: "about.story", reason: "Client-provided About text is empty." });
  }

  if (isBlank(content.instructor.name)) {
    issues.push({ field: "instructor.name", reason: "Instructor full name is empty." });
  }
  if (isBlank(content.instructor.bio)) {
    issues.push({ field: "instructor.bio", reason: "Instructor bio is empty." });
  }

  const enabledClasses = content.classes.filter((item) => item.enabled);
  if (enabledClasses.length === 0) {
    issues.push({
      field: "classes",
      reason: "At least one class offering must be enabled.",
    });
  }

  for (const offering of enabledClasses) {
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

  if (isBlank(content.legal.entityName)) {
    issues.push({ field: "legal.entityName", reason: "Legal entity name for DPDP/Terms is empty." });
  }
  if (isBlank(content.legal.effectiveDate)) {
    issues.push({ field: "legal.effectiveDate", reason: "Legal effective date is empty." });
  }
  if (isBlank(content.legal.retentionPeriod)) {
    issues.push({
      field: "legal.retentionPeriod",
      reason: "Data retention period for Privacy Policy is empty.",
    });
  }

  if (paymentsEnabled) {
    if (isBlank(content.legal.grievanceContactName)) {
      issues.push({
        field: "legal.grievanceContactName",
        reason:
          "Grievance contact name is required when online payments are enabled (Consumer Protection E-Commerce Rules).",
      });
    }
    if (isBlank(content.legal.cancellationAndRefundPolicy)) {
      issues.push({
        field: "legal.cancellationAndRefundPolicy",
        reason: "Cancellation and refund policy text is required when online payments are enabled.",
      });
    }
    if (
      content.shipping.configured &&
      (isBlank(content.shipping.processingDaysText) || isBlank(content.shipping.deliveryWindowText))
    ) {
      issues.push({
        field: "shipping.processingDaysText",
        reason:
          "Shipping processing and delivery window details are required when physical shipping is configured.",
      });
    }
  }

  return issues;
}

export function runContentGate(
  content: SiteContent = siteContent,
  allowPendingContent = process.env.ALLOW_PENDING_CONTENT === "1",
  options: ValidateSiteContentOptions = {}
): { passed: boolean; issues: ValidationIssue[] } {
  const issues = validateSiteContent(content, options);

  if (issues.length === 0) {
    console.log("[prebuild] All required fields in content/site.ts are populated.");
    return { passed: true, issues };
  }

  if (allowPendingContent) {
    console.warn(
      `[prebuild] WARNING: ALLOW_PENDING_CONTENT=1 is active (preview/staging only). ${issues.length} required field(s) in content/site.ts are still empty:`
    );
    for (const issue of issues) {
      console.warn(`  - ${issue.field}: ${issue.reason}`);
    }
    return { passed: true, issues };
  }

  console.error(
    `[prebuild] Build aborted: ${issues.length} required field(s) in content/site.ts are missing or invalid.`
  );
  for (const issue of issues) {
    console.error(`  - ${issue.field}: ${issue.reason}`);
  }
  return { passed: false, issues };
}

const invokedPath = process.argv[1] ?? "";
if (invokedPath.endsWith("check-content.ts")) {
  const { passed } = runContentGate();
  if (!passed) {
    process.exit(1);
  }
}
