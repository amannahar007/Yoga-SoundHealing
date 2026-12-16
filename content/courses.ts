export interface CourseModule {
  number: number;
  title: string;
  note?: string;
}

export interface CourseImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface CourseItem {
  slug: string;
  title: string;
  enabled: boolean;
  featured: boolean;
  summary: string;
  durationDays?: number;
  durationLabel: string;
  priceInr?: number;
  compareAtInr?: number;
  buyEnabled: boolean;
  curriculum: readonly CourseModule[];
  nextBatchText: string;
  needsClientConfirmation?: readonly string[];
  image?: CourseImage;
}

export const courseItems: readonly CourseItem[] = [
  {
    slug: "sound-healing-ttc",
    title: "Sound Healing TTC (Teacher Training Course)",
    enabled: true,
    featured: true,
    summary:
      "7-day immersive sound healing training program covering practical foundational techniques and calm session facilitation.",
    durationDays: 7,
    durationLabel: "7 days",
    priceInr: 24000,
    compareAtInr: 35000,
    buyEnabled: true,
    curriculum: [],
    nextBatchText: "Next batch dates on WhatsApp",
    image: {
      src: "/founder/WhatsApp Image 2026-12-13 at 6.44.58 PM.jpeg",
      alt: "Ojaswani Sharma with seven Tibetan singing bowls, chime bars, bell, and drum",
      width: 1280,
      height: 720,
    },
    needsClientConfirmation: [
      "strike-price-history",
      "batch-dates",
      "venue",
      "inclusions",
      "certificate-details",
    ],
  },
  {
    slug: "self-healing-course",
    title: "Self Healing Course",
    enabled: true,
    featured: true,
    summary:
      "3-day structured program bringing together yoga, mudras, chakra awareness, dowsing, breathwork, sound, and mindfulness practices.",
    durationDays: 3,
    durationLabel: "3 days",
    priceInr: 16000,
    compareAtInr: 24000,
    buyEnabled: true,
    curriculum: [
      { number: 1, title: "Yoga for Daily Wellbeing" },
      { number: 2, title: "The Science of Hasta Mudra" },
      { number: 3, title: "7 Chakra Healing System" },
      { number: 4, title: "Dowsing for Self Healing" },
      { number: 5, title: "Sound Healing Sessions" },
      {
        number: 6,
        title: "Basics of Diet and Nutrition",
        note: "Educational note: this module provides general wellness education only and is not medical or clinical nutritional advice.",
      },
      { number: 7, title: "Breathwork" },
      { number: 8, title: "Making Affirmations for Self" },
      { number: 9, title: "Bhakti Sangeet" },
    ],
    nextBatchText: "Next batch dates on WhatsApp",
    image: {
      src: "/founder/WhatsApp Image 2026-12-13 at 6.24.15 PM.jpeg",
      alt: "Mindful yoga alignment practice outdoors on a mat",
      width: 1600,
      height: 900,
    },
    needsClientConfirmation: [
      "strike-price-history",
      "batch-dates",
      "venue",
      "inclusions",
      "certificate-details",
    ],
  },
  {
    slug: "art-of-self-healing",
    title: "Art of Self Healing",
    enabled: true,
    featured: false,
    summary:
      "Guided personal awareness workshop introducing gentle breath, mindful rest, and calm daily routines.",
    durationLabel: "",
    buyEnabled: false,
    curriculum: [],
    nextBatchText: "Next batch dates on WhatsApp",
  },
  {
    slug: "sound-healing-workshops",
    title: "Sound Healing Workshops",
    enabled: true,
    featured: false,
    summary:
      "Practical group workshops exploring sound listening, singing bowl care, and calm focus.",
    durationLabel: "",
    buyEnabled: false,
    curriculum: [],
    nextBatchText: "Next batch dates on WhatsApp",
    image: {
      src: "/founder/WhatsApp Image 2026-12-13 at 6.44.57 PM.jpeg",
      alt: "Singing bowls and floor cushions prepared for group sound workshops",
      width: 1280,
      height: 720,
    },
  },
  {
    slug: "singing-bowl-introduction-workshop",
    title: "Singing Bowl Introduction Workshop",
    enabled: true,
    featured: false,
    summary:
      "Beginner-friendly hands-on introduction to playing and resting with Tibetan singing bowls.",
    durationLabel: "",
    buyEnabled: false,
    curriculum: [],
    nextBatchText: "Next batch dates on WhatsApp",
    image: {
      src: "/founder/WhatsApp Image 2026-12-13 at 6.44.57 PM.jpeg",
      alt: "Graduated handcrafted Tibetan singing bowls and wooden striker mallet",
      width: 1280,
      height: 720,
    },
  },
  {
    slug: "meditation-and-mindfulness",
    title: "Meditation & Mindfulness",
    enabled: true,
    featured: false,
    summary:
      "Structured guided practice helping build steadier everyday attention, quiet reflection, and calm.",
    durationLabel: "",
    buyEnabled: false,
    curriculum: [],
    nextBatchText: "Next batch dates on WhatsApp",
    image: {
      src: "/founder/WhatsApp Image 2026-12-13 at 6.44.58 PM.jpeg",
      alt: "Ojaswani Sharma seated in calm meditation posture inside the studio",
      width: 1280,
      height: 720,
    },
  },
  {
    slug: "yoga-beginners-program",
    title: "Yoga Beginners Program",
    enabled: true,
    featured: false,
    summary:
      "Progressive foundation program teaching safe yoga postures, breath alignment, and daily habit building.",
    durationLabel: "",
    buyEnabled: false,
    curriculum: [],
    nextBatchText: "Next batch dates on WhatsApp",
    image: {
      src: "/founder/IMG-20261003-WA0032.jpg.jpeg",
      alt: "Beginner-friendly low lunge alignment practice outdoors",
      width: 1280,
      height: 720,
    },
  },
  {
    slug: "kids-yoga-workshop",
    title: "Kids Yoga Workshop",
    enabled: true,
    featured: false,
    summary:
      "Interactive movement, posture, and calming breath games crafted for children and young learners.",
    durationLabel: "",
    buyEnabled: false,
    curriculum: [],
    nextBatchText: "Next batch dates on WhatsApp",
  },
  {
    slug: "womens-wellness-workshop",
    title: "Women's Wellness Workshop",
    enabled: true,
    featured: false,
    summary:
      "Supportive workshop focused on mindful movement, breath awareness, relaxation, and self-care for women.",
    durationLabel: "",
    buyEnabled: false,
    curriculum: [],
    nextBatchText: "Next batch dates on WhatsApp",
  },
  {
    slug: "online-wellness-programs",
    title: "Online Wellness Programs",
    enabled: true,
    featured: false,
    summary:
      "Live remote courses and workshops uniting movement, breathwork, and mindful listening from home.",
    durationLabel: "",
    buyEnabled: false,
    curriculum: [],
    nextBatchText: "Next batch dates on WhatsApp",
  },
  {
    slug: "special-weekend-workshops",
    title: "Special Weekend Workshops",
    enabled: true,
    featured: false,
    summary:
      "Focused weekend sessions highlighting seasonal breathwork, sound baths, or themed yoga modules.",
    durationLabel: "",
    buyEnabled: false,
    curriculum: [],
    nextBatchText: "Next batch dates on WhatsApp",
  },
] as const;

export function getEnabledCourses(): CourseItem[] {
  return courseItems.filter((item) => item.enabled);
}

export function getFeaturedCourses(): CourseItem[] {
  return courseItems.filter((item) => item.enabled && item.featured);
}

export function getCourseBySlug(slug: string): CourseItem | undefined {
  return courseItems.find((item) => item.enabled && item.slug === slug);
}
