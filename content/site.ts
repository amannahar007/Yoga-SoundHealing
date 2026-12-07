export interface ClassScheduleSlot {
  days: string;
  time: string;
  mode: "Online" | "Offline";
  locationNote?: string;
}

export interface ClassOffering {
  id: string;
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
  section: "home" | "about" | "classes";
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
    categories: ["Yoga", "Sound Healing", "Zumba"] as const,
    focusAreas: ["Fitness", "Relaxation", "Wellness"] as const,
  },
  contact: {
    phoneDisplay: "",
    phoneE164: "",
    whatsappE164: "",
    email: "",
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
    qualifications: [] as string[],
    bio: "",
  },
  classes: [
    {
      id: "yoga-women",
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
      title: "Sound Healing",
      audience: "All Adults",
      category: "Sound Healing",
      modes: ["Online", "Offline"],
      summary: "Sound healing sessions focused on relaxation and wellness.",
      duration: "",
      priceInr: "",
      schedule: [],
    },
    {
      id: "zumba",
      title: "Zumba",
      audience: "All Adults",
      category: "Zumba",
      modes: ["Online", "Offline"],
      summary: "Zumba sessions focused on fitness and wellness.",
      duration: "",
      priceInr: "",
      schedule: [],
    },
  ] as ClassOffering[],
  legal: {
    entityName: "",
    grievanceContactName: "",
    effectiveDate: "",
    policyVersion: "2026-12-07-v1",
    retentionPeriod: "",
    cancellationAndRefundPolicy: "",
  },
  media: {
    photos: [],
  },
};
