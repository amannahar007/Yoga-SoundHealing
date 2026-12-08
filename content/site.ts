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
  width: number;
  height: number;
  section: "home" | "about" | "classes" | "instructor" | "gallery";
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
  classes: ClassOffering[];
  offers: {
    freeTrialEnabled: boolean;
    freeTrialLabel: string;
  };
  packages: PricingPackage[];
  testimonials: TestimonialItem[];
  faq: FaqItem[];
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
    story: "",
    approach: "",
  },
  instructor: {
    name: "",
    role: "",
    qualifications: [],
    bio: "",
  },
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
        "Sound healing at Ojaswani Yoga & Soundhealing is a gentle relaxation and listening practice using soothing sound resonance. Participants rest comfortably while focusing on breath, calm, and overall wellbeing. It is a wellness practice and not medical treatment.",
      requiresClientFacts: false,
    },
    {
      question: "What should I wear and bring to a session?",
      answer:
        "Wear comfortable, breathable clothing that allows easy movement. For offline sessions, bring a water bottle; if you prefer your own mat, you are welcome to bring it or check on WhatsApp before your first class.",
      requiresClientFacts: false,
    },
    {
      question: "How does registration work?",
      answer:
        "Choose a class on the website and complete the short registration form on the Join page, or message us directly on WhatsApp. Your enquiry is saved immediately so we can share relevant batch details.",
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
        "Tap any Message on WhatsApp button on the site or write to +91 72028 57427 to ask about online or offline classes in Rajkot.",
      requiresClientFacts: false,
    },
  ],
  legal: {
    entityName: "",
    grievanceContactName: "",
    effectiveDate: "",
    policyVersion: "2026-12-08-v2",
    retentionPeriod: "",
    cancellationAndRefundPolicy: "",
  },
  media: {
    photos: [],
    gallery: [],
  },
};

export function getEnabledClasses(content: SiteContent = siteContent): ClassOffering[] {
  return content.classes.filter((item) => item.enabled);
}

export function resolveClassLabel(
  classId: string | null | undefined,
  content: SiteContent = siteContent
): string {
  if (!classId) return "";
  const match = content.classes.find((c) => c.id === classId);
  return match?.title ?? classId;
}

export function getVisibleFaqs(content: SiteContent = siteContent): FaqItem[] {
  return content.faq.filter(
    (item) =>
      item.question.trim().length > 0 &&
      item.answer.trim().length > 0 &&
      !item.requiresClientFacts
  );
}
