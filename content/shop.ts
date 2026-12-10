export type ShopProductKind = "physical" | "digital";

export interface ShopProductImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ShopCategory {
  id: string;
  title: string;
  badge?: string;
  summary: string;
  kind: ShopProductKind;
}

export interface ShopProduct {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  kind: ShopProductKind;
  enabled: boolean;
  priceInr?: number;
  compareAtInr?: number;
  images: readonly ShopProductImage[];
  description?: string;
  digitalStoragePath?: string;
  buyEnabled: boolean;
}

export const shopCategories: readonly ShopCategory[] = [
  {
    id: "yoga-essentials",
    title: "Yoga Essentials",
    summary:
      "Everyday mats, props, bolsters, blankets, and cushions supporting steady posture alignment.",
    kind: "physical",
  },
  {
    id: "ojaswani-clothing",
    title: "OJASWANI Clothing",
    badge: "Own collection",
    summary:
      "Our in-house studio apparel line designed for comfortable movement and calm meditation practice.",
    kind: "physical",
  },
  {
    id: "sound-healing-instruments",
    title: "Sound Healing Instruments",
    summary:
      "Hand-selected Tibetan singing bowls, tuning forks, tingsha bells, mallets, and acoustic accessories.",
    kind: "physical",
  },
  {
    id: "meditation-wellness",
    title: "Meditation & Wellness",
    summary:
      "Mala beads, mindfulness journals, affirmation cards, eye pillows, incense holders, and candles.",
    kind: "physical",
  },
  {
    id: "wellness-gift-hampers",
    title: "Wellness Gift Hampers",
    summary:
      "Curated gift boxes and corporate hampers uniting movement, meditation, and sound care items.",
    kind: "physical",
  },
  {
    id: "digital-products",
    title: "Digital Products",
    summary:
      "Downloadable yoga e-books, guided meditation audio, workbooks, and online practice guides.",
    kind: "digital",
  },
] as const;

export const shopProducts: readonly ShopProduct[] = [
  // Yoga Essentials
  {
    id: "yoga-mats",
    slug: "yoga-mats",
    name: "Yoga Mats",
    categoryId: "yoga-essentials",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "yoga-blocks",
    slug: "yoga-blocks",
    name: "Yoga Blocks",
    categoryId: "yoga-essentials",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "yoga-straps",
    slug: "yoga-straps",
    name: "Yoga Straps",
    categoryId: "yoga-essentials",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "yoga-wheels",
    slug: "yoga-wheels",
    name: "Yoga Wheels",
    categoryId: "yoga-essentials",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "yoga-bolsters",
    slug: "yoga-bolsters",
    name: "Yoga Bolsters",
    categoryId: "yoga-essentials",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "yoga-blankets",
    slug: "yoga-blankets",
    name: "Yoga Blankets",
    categoryId: "yoga-essentials",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "meditation-cushions",
    slug: "meditation-cushions",
    name: "Meditation Cushions",
    categoryId: "yoga-essentials",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },

  // OJASWANI Clothing (Own Collection)
  {
    id: "womens-yoga-wear",
    slug: "womens-yoga-wear",
    name: "Women's Yoga Wear",
    categoryId: "ojaswani-clothing",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "mens-yoga-wear",
    slug: "mens-yoga-wear",
    name: "Men's Yoga Wear",
    categoryId: "ojaswani-clothing",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "yoga-leggings",
    slug: "yoga-leggings",
    name: "Yoga Leggings",
    categoryId: "ojaswani-clothing",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "sports-bras",
    slug: "sports-bras",
    name: "Sports Bras",
    categoryId: "ojaswani-clothing",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "yoga-t-shirts",
    slug: "yoga-t-shirts",
    name: "Yoga T-Shirts",
    categoryId: "ojaswani-clothing",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "meditation-wear",
    slug: "meditation-wear",
    name: "Meditation Wear",
    categoryId: "ojaswani-clothing",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },

  // Sound Healing Instruments
  {
    id: "tibetan-singing-bowls",
    slug: "tibetan-singing-bowls",
    name: "Tibetan Singing Bowls",
    categoryId: "sound-healing-instruments",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "crystals",
    slug: "crystals",
    name: "Crystals",
    categoryId: "sound-healing-instruments",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "sound-healing-mallets",
    slug: "sound-healing-mallets",
    name: "Sound Healing Mallets",
    categoryId: "sound-healing-instruments",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "tuning-forks",
    slug: "tuning-forks",
    name: "Tuning Forks",
    categoryId: "sound-healing-instruments",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "tingsha-bells",
    slug: "tingsha-bells",
    name: "Tingsha Bells",
    categoryId: "sound-healing-instruments",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "meditation-bells",
    slug: "meditation-bells",
    name: "Meditation Bells",
    categoryId: "sound-healing-instruments",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "sound-healing-accessories",
    slug: "sound-healing-accessories",
    name: "Sound Healing Accessories",
    categoryId: "sound-healing-instruments",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },

  // Meditation & Wellness
  {
    id: "meditation-mala",
    slug: "meditation-mala",
    name: "Meditation Mala",
    categoryId: "meditation-wellness",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "meditation-journals",
    slug: "meditation-journals",
    name: "Meditation Journals",
    categoryId: "meditation-wellness",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "affirmation-cards",
    slug: "affirmation-cards",
    name: "Affirmation Cards",
    categoryId: "meditation-wellness",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "gratitude-journals",
    slug: "gratitude-journals",
    name: "Gratitude Journals",
    categoryId: "meditation-wellness",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "incense-holders",
    slug: "incense-holders",
    name: "Incense Holders",
    categoryId: "meditation-wellness",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "meditation-candles",
    slug: "meditation-candles",
    name: "Meditation Candles",
    categoryId: "meditation-wellness",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "eye-pillows",
    slug: "eye-pillows",
    name: "Eye Pillows",
    categoryId: "meditation-wellness",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "relaxation-accessories",
    slug: "relaxation-accessories",
    name: "Relaxation Accessories",
    categoryId: "meditation-wellness",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },

  // Wellness Gift Hampers
  {
    id: "yoga-starter-kit",
    slug: "yoga-starter-kit",
    name: "Yoga Starter Kit",
    categoryId: "wellness-gift-hampers",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "meditation-gift-box",
    slug: "meditation-gift-box",
    name: "Meditation Gift Box",
    categoryId: "wellness-gift-hampers",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "sound-healing-gift-box",
    slug: "sound-healing-gift-box",
    name: "Sound Healing Gift Box",
    categoryId: "wellness-gift-hampers",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "self-care-hamper",
    slug: "self-care-hamper",
    name: "Self-Care Hamper",
    categoryId: "wellness-gift-hampers",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "corporate-wellness-gifts",
    slug: "corporate-wellness-gifts",
    name: "Corporate Wellness Gifts",
    categoryId: "wellness-gift-hampers",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "customized-gift-hampers",
    slug: "customized-gift-hampers",
    name: "Customized Gift Hampers",
    categoryId: "wellness-gift-hampers",
    kind: "physical",
    enabled: true,
    images: [],
    buyEnabled: false,
  },

  // Digital Products
  {
    id: "yoga-e-books",
    slug: "yoga-e-books",
    name: "Yoga E-Books",
    categoryId: "digital-products",
    kind: "digital",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "guided-meditation-audio",
    slug: "guided-meditation-audio",
    name: "Guided Meditation Audio",
    categoryId: "digital-products",
    kind: "digital",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "yoga-practice-guides",
    slug: "yoga-practice-guides",
    name: "Yoga Practice Guides",
    categoryId: "digital-products",
    kind: "digital",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "self-healing-workbooks",
    slug: "self-healing-workbooks",
    name: "Self-Healing Workbooks",
    categoryId: "digital-products",
    kind: "digital",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "affirmation-e-books",
    slug: "affirmation-e-books",
    name: "Affirmation E-Books",
    categoryId: "digital-products",
    kind: "digital",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
  {
    id: "online-yoga-programs",
    slug: "online-yoga-programs",
    name: "Online Yoga Programs",
    categoryId: "digital-products",
    kind: "digital",
    enabled: true,
    images: [],
    buyEnabled: false,
  },
] as const;

export function getShopCategory(categoryId: string): ShopCategory | undefined {
  return shopCategories.find((c) => c.id === categoryId);
}

export function getProductsByCategory(categoryId: string): ShopProduct[] {
  return shopProducts.filter((p) => p.enabled && p.categoryId === categoryId);
}

export function getShopProduct(categoryId: string, slug: string): ShopProduct | undefined {
  return shopProducts.find(
    (p) => p.enabled && p.categoryId === categoryId && p.slug === slug
  );
}
