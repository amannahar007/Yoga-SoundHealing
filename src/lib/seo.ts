import { siteContent } from "@content/site";

const FULL_SUFFIX = ` | ${siteContent.brand.name}`;
const SHORT_SUFFIX = " | Ojaswani Rajkot";
const MIN_TITLE_LEN = 50;
const MAX_TITLE_LEN = 60;
const MIN_DESC_LEN = 140;
const MAX_DESC_LEN = 160;

/**
 * Normalizes a page title so the final rendered <title> (including layout template when used)
 * stays readable and targets the 50 to 60 character window without truncating mid-word.
 */
export function buildSeoTitle(baseTitle: string): {
  titleConfig: string | { absolute: string };
  resolvedTitle: string;
} {
  const clean = baseTitle.trim().replace(/\s+/g, " ");
  const withFull = `${clean}${FULL_SUFFIX}`;
  if (withFull.length >= MIN_TITLE_LEN && withFull.length <= MAX_TITLE_LEN) {
    return { titleConfig: clean, resolvedTitle: withFull };
  }

  if (withFull.length < MIN_TITLE_LEN) {
    const withCity = `${clean} in ${siteContent.location.city}`;
    const cityFull = `${withCity}${FULL_SUFFIX}`;
    if (cityFull.length <= MAX_TITLE_LEN) {
      return { titleConfig: withCity, resolvedTitle: cityFull };
    }
    return { titleConfig: clean, resolvedTitle: withFull };
  }

  const withShort = `${clean}${SHORT_SUFFIX}`;
  if (withShort.length >= MIN_TITLE_LEN && withShort.length <= MAX_TITLE_LEN) {
    return { titleConfig: { absolute: withShort }, resolvedTitle: withShort };
  }

  if (withShort.length < MIN_TITLE_LEN) {
    const cityShort = `${clean} (${siteContent.location.city})${SHORT_SUFFIX}`;
    if (cityShort.length <= MAX_TITLE_LEN) {
      return { titleConfig: { absolute: cityShort }, resolvedTitle: cityShort };
    }
    const studioFull = `${clean} | Ojaswani Studio Rajkot`;
    if (studioFull.length <= MAX_TITLE_LEN) {
      return { titleConfig: { absolute: studioFull }, resolvedTitle: studioFull };
    }
  }

  if (clean.length >= MIN_TITLE_LEN && clean.length <= MAX_TITLE_LEN) {
    return { titleConfig: { absolute: clean }, resolvedTitle: clean };
  }

  // Trim gracefully with short brand suffix if longer than 60 chars.
  const budget = MAX_TITLE_LEN - SHORT_SUFFIX.length;
  const words = clean.split(" ");
  let shortened = "";
  for (const word of words) {
    const next = shortened ? `${shortened} ${word}` : word;
    if (next.length > budget) {
      break;
    }
    shortened = next;
  }
  const finalTitle = `${shortened || clean.slice(0, budget).trim()}${SHORT_SUFFIX}`;
  return { titleConfig: { absolute: finalTitle }, resolvedTitle: finalTitle };
}

/**
 * Formats a meta description into the 140 to 160 character target range using only
 * factual studio context when the source copy is shorter or longer.
 */
export function buildSeoDescription(primary: string, fallbackContext?: string): string {
  const cleanPrimary = primary.trim().replace(/\s+/g, " ");
  const padClause =
    fallbackContext?.trim().replace(/\s+/g, " ") ||
    `Guided by Ojaswani Sharma at ${siteContent.brand.name} in ${siteContent.location.city}, Gujarat and online.`;

  let text = cleanPrimary;
  if (text.length < MIN_DESC_LEN) {
    const joined = text.endsWith(".") ? `${text} ${padClause}` : `${text}. ${padClause}`;
    text = joined;
  }

  if (text.length < MIN_DESC_LEN) {
    text = `${text} Enquire on WhatsApp or register online.`;
  }

  if (text.length <= MAX_DESC_LEN) {
    return text;
  }

  const sliceBudget = MAX_DESC_LEN - 1;
  const trimmed = text.slice(0, sliceBudget);
  const lastSpace = trimmed.lastIndexOf(" ");
  const candidate = (lastSpace > MIN_DESC_LEN - 15 ? trimmed.slice(0, lastSpace) : trimmed).replace(
    /[,:;.\s]+$/,
    ""
  );
  return `${candidate}.`;
}

export function buildBreadcrumbJsonLd(
  siteUrl: string,
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((entry, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: entry.name,
      item: entry.path === "/" ? siteUrl : `${siteUrl}${entry.path}`,
    })),
  };
}

/**
 * Serialise JSON-LD for a <script> tag. Escapes "<" so data can never close the
 * script element (defence in depth against stored XSS).
 */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
