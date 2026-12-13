export * from "./founder";
export * from "./services";
export * from "./courses";
export * from "./shop";

import { courseItems, getCourseBySlug } from "./courses";
import { founderContent, type FounderContent } from "./founder";
import {
  getServiceBySlug,
  resolveServiceOrLegacy,
  serviceCategories,
  serviceItems,
  type ServiceCategory,
  type ServiceItem,
} from "./services";
import {
  getShopProduct,
  shopCategories,
  shopProducts,
  type ShopCategory,
  type ShopProduct,
} from "./shop";

export interface ClassScheduleSlot {
  days: string;
  time: string;
  mode: "Online" | "Offline";
  locationNote?: string;
}

export interface ClassOffering {
  id: string;
  enabled: boolean;
  title: string;
  audience: "Women" | "Men" | "Kids" | "All Adults";
  category: "Yoga" | "Sound Healing" | "Zumba";
  modes: Array<"Online" | "Offline">;
  summary: string;
  duration: string;
  priceInr: string;
  schedule: ClassScheduleSlot[];
}

export interface ClientPhoto {
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
  section: "home" | "about" | "classes" | "instructor" | "gallery";
  orientation?: "portrait" | "landscape";
  objectPosition?: string;
}

export interface TestimonialItem {
  name: string;
  text: string;
  classId?: string;
  date?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
  requiresClientFacts: boolean;
}

export interface PricingPackage {
  id: string;
  title: string;
  description: string;
  priceInr: string;
  validity: string;
  classIds: string[];
  paymentUrl?: string;
}

export interface ShippingConfig {
  configured: boolean;
  flatFeeInr: number | null;
  freeAboveInr: number | null;
  serviceablePinCodes: string[];
  processingDaysText: string;
  deliveryWindowText: string;
  returnWindowDays: number | null;
}

export interface GstConfig {
  configured: boolean;
  gstin: string;
  stateName: string;
}

export interface SiteContent {
  brand: {
    name: string;
    logoAlt: string;
    shortName: string;
    instagramHandle: string;
    instagramUrl: string;
    linkedinUrl: string;
    taglines: readonly [string, string, string];
    goldAccentHex: string;
    vectorLogoAvailable: boolean;
  };
  domain: {
    siteUrl: string;
    canonicalHost: string;
  };
  location: {
    city: string;
    state: string;
    country: string;
  };
  offeringsOverview: {
    audiences: readonly string[];
    modes: readonly string[];
    categories: readonly string[];
    focusAreas: readonly string[];
  };
  contact: {
    phoneDisplay: string;
    phoneE164: string;
    whatsappE164: string;
    email: string;
    addressLine: string;
    locality: string;
    postalCode: string;
    googleMapsUrl: string;
  };
  about: {
    story: string;
    approach: string;
  };
  instructor: {
    name: string;
    role: string;
    qualifications: string[];
    bio: string;
  };
  founder: FounderContent;
  serviceCategories: readonly ServiceCategory[];
  services: readonly ServiceItem[];
  courses: typeof courseItems;
  shopCategories: readonly ShopCategory[];
  shopProducts: readonly ShopProduct[];
  classes: ClassOffering[];
  offers: {
    freeTrialEnabled: boolean;
    freeTrialLabel: string;
  };
  packages: PricingPackage[];
  testimonials: TestimonialItem[];
  faq: FaqItem[];
  shipping: ShippingConfig;
  gst: GstConfig;
  legal: {
    entityName: string;
    grievanceContactName: string;
    effectiveDate: string;
    policyVersion: string;
    retentionPeriod: string;
    cancellationAndRefundPolicy: string;
  };
  media: {
    photos: ClientPhoto[];
    gallery: ClientPhoto[];
  };
}

export const siteContent: SiteContent = {
  brand: {
    name: "Ojaswani Yoga & Soundhealing",
    logoAlt: "Ojaswani Yoga & Sound Healing",
    shortName: "Ojaswani",
    instagramHandle: "ojaswani.yoga_soundhealing",
    instagramUrl: "https://www.instagram.com/ojaswani.yoga_soundhealing",
    linkedinUrl: "https://www.linkedin.com/in/ojaswani-sharma-135646454",
    taglines: [
      "Move. Breathe. Balance.",
      "Yoga. Breath. Sound. Inner Balance.",
      "Come back to yourself.",
    ] as const,
    goldAccentHex: "", // Must be sampled from client's Instagram posts before production build
    vectorLogoAvailable: false,
  },
  domain: {
    siteUrl: "", // e.g. "https://ojaswaniyoga.in"
    canonicalHost: "", // e.g. "ojaswaniyoga.in"
  },
  location: {
    city: "Rajkot",
    state: "Gujarat",
    country: "India",
  },
  offeringsOverview: {
    audiences: ["Women", "Men", "Kids"] as const,
    modes: ["Online", "Offline"] as const,
    categories: ["Yoga", "Sound Healing"] as const,
    focusAreas: ["Fitness", "Relaxation", "Wellness"] as const,
  },
  contact: {
    phoneDisplay: "+91 72028 57427",
    phoneE164: "+917202857427",
    whatsappE164: "+917202857427",
    email: "ojaswaniyogasoundhealing@gmail.com",
    addressLine: "",
    locality: "Rajkot",
    postalCode: "",
    googleMapsUrl: "",
  },
  about: {
    story: founderContent.storyParagraphs.join(" "),
    approach: founderContent.philosophyParagraphs.join(" "),
  },
  instructor: {
    name: founderContent.name,
    role: founderContent.role,
    qualifications: [...founderContent.qualifications],
    bio: founderContent.introductionParagraphs.join(" "),
  },
  founder: founderContent,
  serviceCategories,
  services: serviceItems,
  courses: courseItems,
  shopCategories,
  shopProducts,
  classes: [
    {
      id: "yoga-women",
      enabled: true,
      title: "Yoga for Women",
      audience: "Women",
      category: "Yoga",
      modes: ["Online", "Offline"],
      summary: "Yoga sessions for women focused on fitness, relaxation, and wellness.",
      duration: "",
      priceInr: "",
      schedule: [],
    },
    {
      id: "yoga-men",
      enabled: true,
      title: "Yoga for Men",
      audience: "Men",
      category: "Yoga",
      modes: ["Online", "Offline"],
      summary: "Yoga sessions for men focused on fitness, relaxation, and wellness.",
      duration: "",
      priceInr: "",
      schedule: [],
    },
    {
      id: "yoga-kids",
      enabled: true,
      title: "Yoga for Kids",
      audience: "Kids",
      category: "Yoga",
      modes: ["Online", "Offline"],
      summary: "Yoga sessions for kids focused on fitness, relaxation, and wellness.",
      duration: "",
      priceInr: "",
      schedule: [],
    },
    {
      id: "sound-healing",
      enabled: true,
      title: "Sound Healing",
      audience: "All Adults",
      category: "Sound Healing",
      modes: ["Online", "Offline"],
      summary: "Sound healing sessions focused on relaxation and calm.",
      duration: "",
      priceInr: "",
      schedule: [],
    },
    {
      id: "zumba",
      enabled: false, // Disabled until Zumba licence/authorisation is confirmed by the client
      title: "Zumba",
      audience: "All Adults",
      category: "Zumba",
      modes: ["Online", "Offline"],
      summary: "Zumba sessions focused on fitness and wellness.",
      duration: "",
      priceInr: "",
      schedule: [],
    },
  ],
  offers: {
    freeTrialEnabled: false,
    freeTrialLabel: "",
  },
  packages: [],
  testimonials: [],
  faq: [
    {
      question: "What is sound healing?",
      answer:
        "Sound healing at Ojaswani Yoga & Soundhealing is a gentle relaxation and listening practice using soothing Tibetan singing bowls and acoustic instruments. Participants rest comfortably while focusing on breath, calm, and overall wellbeing. It is a wellness practice and not medical treatment.",
      requiresClientFacts: false,
    },
    {
      question: "What happens in a group sound bath?",
      answer:
        "During a group sound bath, participants sit or lie down comfortably on mats while resonant sound waves play slowly around the space. No movement experience is needed, making it approachable for first-time visitors.",
      requiresClientFacts: false,
    },
    {
      question: "What should I wear and bring to a session?",
      answer:
        "Wear comfortable, breathable clothing that allows easy movement. For offline sessions, bring a water bottle; if you prefer your own mat, you are welcome to bring it or check on WhatsApp before your first class.",
      requiresClientFacts: false,
    },
    {
      question: "How does registration or booking work?",
      answer:
        "Choose a service, course, or batch on the website and submit the short enquiry or registration form, or message us directly on WhatsApp. If you sign in with your account, your details pre-fill automatically.",
      requiresClientFacts: false,
    },
    {
      question: "Can parents register children for Yoga for Kids?",
      answer:
        "Yes. On the Join page, choose My child and fill in the parent or guardian details along with the child's name, age, and parental consent.",
      requiresClientFacts: false,
    },
    {
      question: "How can I reach the studio quickly with questions?",
      answer:
        "Tap any Message on WhatsApp button on the site or write to +91 72028 57427 to ask about online or offline sessions in Rajkot.",
      requiresClientFacts: false,
    },
  ],
  shipping: {
    configured: false,
    flatFeeInr: null,
    freeAboveInr: null,
    serviceablePinCodes: [],
    processingDaysText: "",
    deliveryWindowText: "",
    returnWindowDays: null,
  },
  gst: {
    configured: false,
    gstin: "",
    stateName: "Gujarat",
  },
  legal: {
    entityName: "",
    grievanceContactName: "",
    effectiveDate: "",
    policyVersion: "2026-12-10-v3",
    retentionPeriod: "",
    cancellationAndRefundPolicy: "",
  },
  media: {
    photos: founderContent.photo
      ? [
          {
            src: founderContent.photo.src,
            alt: founderContent.photo.alt,
            width: founderContent.photo.width,
            height: founderContent.photo.height,
            section: "instructor",
          },
        ]
      : [],
    gallery: [
      {
        src: "/founder/IMG-20261003-WA0030.jpg.jpeg",
        alt: "Ojaswani Sharma practicing Ustrasana camel pose outdoors on a yoga mat",
        caption: "Ustrasana: Mindful outdoor practice",
        width: 720,
        height: 1280,
        section: "gallery",
        orientation: "portrait",
        objectPosition: "50% 58%",
      },
      {
        src: "/founder/WhatsApp Image 2026-12-13 at 6.44.58 PM.jpeg",
        alt: "Ojaswani Sharma seated front-facing in meditation posture with singing bowls and chimes",
        caption: "Studio setup: Seated awareness & singing bowls",
        width: 1280,
        height: 720,
        section: "gallery",
        orientation: "landscape",
        objectPosition: "50% 50%",
      },
      {
        src: "/founder/WhatsApp Image 2026-12-13 at 6.44.57 PM.jpeg",
        alt: "Close-up of six Tibetan singing bowls, striker mallet, drum, and floor bolster",
        caption: "Sound healing instruments in studio",
        width: 1280,
        height: 720,
        section: "gallery",
        orientation: "landscape",
        objectPosition: "32% 58%",
      },
      {
        src: "/founder/IMG-20261003-WA0032.jpg.jpeg",
        alt: "Ojaswani Sharma practicing Anjaneyasana crescent lunge outdoors beneath green trees",
        caption: "Anjaneyasana: Guided posture & breath alignment",
        width: 1280,
        height: 720,
        section: "gallery",
        orientation: "landscape",
        objectPosition: "50% 45%",
      },
      {
        src: "/founder/WhatsApp Image 2026-12-13 at 6.24.15 PM.jpeg",
        alt: "Ojaswani Sharma practicing Uttanasana standing forward fold outdoors",
        caption: "Uttanasana: Mindful flexibility practice",
        width: 1600,
        height: 900,
        section: "gallery",
        orientation: "landscape",
        objectPosition: "50% 50%",
      },
    ],
  },
};

export function getEnabledClasses(content: SiteContent = siteContent): ClassOffering[] {
  return content.classes.filter((item) => item.enabled);
}

export function isValidJoinTarget(classId: string): boolean {
  if (siteContent.classes.some((c) => c.enabled && c.id === classId)) {
    return true;
  }
  return Boolean(resolveServiceOrLegacy(classId));
}

export function getJoinClassOptions(): Array<{ id: string; title: string }> {
  const seen = new Set<string>();
  const out: Array<{ id: string; title: string }> = [];

  for (const legacy of siteContent.classes) {
    if (legacy.enabled && !seen.has(legacy.id)) {
      seen.add(legacy.id);
      out.push({ id: legacy.id, title: legacy.title });
    }
  }
  for (const svc of siteContent.services) {
    if (!svc.enabled) continue;
    const mapsToAlreadyIncludedLegacy = svc.legacyClassIds?.some((lid) => seen.has(lid));
    if (mapsToAlreadyIncludedLegacy) continue;
    if (!seen.has(svc.slug)) {
      seen.add(svc.slug);
      out.push({ id: svc.slug, title: svc.title });
    }
  }
  return out;
}

export function resolveClassLabel(
  classId: string | null | undefined,
  content: SiteContent = siteContent
): string {
  if (!classId) return "";
  const legacyMatch = content.classes.find((c) => c.id === classId);
  if (legacyMatch) return legacyMatch.title;
  const serviceMatch = content.services.find(
    (s) => s.slug === classId || s.legacyClassIds?.includes(classId)
  );
  if (serviceMatch) return serviceMatch.title;
  const courseMatch = content.courses.find((c) => c.slug === classId);
  if (courseMatch) return courseMatch.title;
  const shopMatch = content.shopProducts.find((p) => p.id === classId || p.slug === classId);
  if (shopMatch) return shopMatch.name;
  return classId;
}

export function getVisibleFaqs(content: SiteContent = siteContent): FaqItem[] {
  return content.faq.filter(
    (item) =>
      item.question.trim().length > 0 &&
      item.answer.trim().length > 0 &&
      !item.requiresClientFacts
  );
}

export interface PurchasableCatalogItem {
  targetType: "course" | "product";
  targetId: string;
  title: string;
  priceInr: number;
  kind: "course" | "digital" | "physical";
  buyEnabled: boolean;
  digitalStoragePath?: string;
}

export function resolvePurchasableCatalogItem(
  targetType: string,
  targetId: string
): PurchasableCatalogItem | null {
  if (targetType === "course") {
    const course = getCourseBySlug(targetId);
    if (!course || typeof course.priceInr !== "number") return null;
    return {
      targetType: "course",
      targetId: course.slug,
      title: course.title,
      priceInr: course.priceInr,
      kind: "course",
      buyEnabled: course.buyEnabled,
    };
  }
  if (targetType === "product") {
    const product = shopProducts.find(
      (p) => p.enabled && (p.id === targetId || p.slug === targetId)
    );
    if (!product || typeof product.priceInr !== "number") return null;
    return {
      targetType: "product",
      targetId: product.id,
      title: product.name,
      priceInr: product.priceInr,
      kind: product.kind,
      buyEnabled: product.buyEnabled,
      digitalStoragePath: product.digitalStoragePath,
    };
  }
  return null;
}

export function isCatalogItemDirectPurchaseEnabled(item: {
  kind: "course" | "digital" | "physical";
  buyEnabled: boolean;
  priceInr?: number;
  digitalStoragePath?: string;
}): boolean {
  if (process.env.NEXT_PUBLIC_PAYMENTS_ENABLED !== "1") return false;
  if (!item.buyEnabled) return false;
  if (typeof item.priceInr !== "number" || item.priceInr <= 0) return false;
  if (item.kind === "digital") {
    return Boolean(item.digitalStoragePath?.trim());
  }
  if (item.kind === "physical") {
    return siteContent.shipping.configured;
  }
  return true;
}

export { getCourseBySlug, getServiceBySlug, getShopProduct };
