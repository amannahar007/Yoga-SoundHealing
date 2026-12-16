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
  image?: ShopProductImage;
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
    // PLACEHOLDER stock photo, replace with own product photo
    image: {
      src: "/products/categories/yoga-essentials.webp",
      alt: "Rolled studio yoga mats and folded woven blankets stacked neatly on a timber shelf",
      width: 1600,
      height: 1200,
    },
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
    // PLACEHOLDER stock photo, replace with own product photo
    image: {
      src: "/products/categories/sound-healing-instruments.webp",
      alt: "Engraved brass Tibetan singing bowl and wooden striker mallet resting on soft white linen",
      width: 1600,
      height: 1200,
    },
  },
  {
    id: "meditation-wellness",
    title: "Meditation & Wellness",
    summary:
      "Mala beads, mindfulness journals, affirmation cards, eye pillows, incense holders, and candles.",
    kind: "physical",
    // PLACEHOLDER stock photo, replace with own product photo
    image: {
      src: "/products/categories/meditation-wellness.webp",
      alt: "Brass singing bowl, burning incense stick, and natural crystals arranged on a warm wood table",
      width: 1600,
      height: 1200,
    },
  },
  {
    id: "wellness-gift-hampers",
    title: "Wellness Gift Hampers",
    summary:
      "Curated gift boxes and corporate hampers uniting movement, meditation, and sound care items.",
    kind: "physical",
    // PLACEHOLDER stock photo, replace with own product photo
    image: {
      src: "/products/categories/wellness-gift-hampers.webp",
      alt: "Natural kraft wellness gift boxes being arranged with hand-poured candles and dried botanicals",
      width: 1600,
      height: 1200,
    },
  },
  {
    id: "digital-products",
    title: "Digital Products",
    summary:
      "Downloadable yoga e-books, guided meditation audio, workbooks, and online practice guides.",
    kind: "digital",
    // PLACEHOLDER stock photo, replace with own product photo
    image: {
      src: "/products/categories/digital-products.webp",
      alt: "Minimal light workspace with a blank tablet, warm teacup on a wooden tray, notebook, and studio leaf",
      width: 1600,
      height: 1200,
    },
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
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/yoga-essentials/yoga-mats.webp",
        alt: "Rolled dark earth-tone yoga mat resting on a warm timber studio floor",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "yoga-blocks",
    slug: "yoga-blocks",
    name: "Yoga Blocks",
    categoryId: "yoga-essentials",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/yoga-essentials/yoga-blocks.webp",
        alt: "Pair of unbranded natural cork yoga blocks placed atop a sage green practice mat",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "yoga-straps",
    slug: "yoga-straps",
    name: "Yoga Straps",
    categoryId: "yoga-essentials",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/yoga-essentials/yoga-straps.webp",
        alt: "Coiled grey-taupe cotton yoga strap resting on a cork block in soft daylight",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "yoga-wheels",
    slug: "yoga-wheels",
    name: "Yoga Wheels",
    categoryId: "yoga-essentials",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/yoga-essentials/yoga-wheels.webp",
        alt: "Practitioner opening the upper back over a circular yoga wheel outdoors in warm golden light",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "yoga-bolsters",
    slug: "yoga-bolsters",
    name: "Yoga Bolsters",
    categoryId: "yoga-essentials",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/yoga-essentials/yoga-bolsters.webp",
        alt: "Cylindrical studio yoga bolsters and restorative cushions stored cleanly in wooden cubbies",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "yoga-blankets",
    slug: "yoga-blankets",
    name: "Yoga Blankets",
    categoryId: "yoga-essentials",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/yoga-essentials/yoga-blankets.webp",
        alt: "Rolled textured studio yoga blanket in warm earthy taupe and brown tones",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "meditation-cushions",
    slug: "meditation-cushions",
    name: "Meditation Cushions",
    categoryId: "yoga-essentials",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/yoga-essentials/meditation-cushions.webp",
        alt: "Soft woven cream and sage green floor cushions stacked in a quiet sunlit corner",
        width: 1500,
        height: 1125,
      },
    ],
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
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/sound-healing-instruments/tibetan-singing-bowls.webp",
        alt: "Hand-hammered golden brass Tibetan singing bowl centered on a warm stone surface",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "crystals",
    slug: "crystals",
    name: "Crystals",
    categoryId: "sound-healing-instruments",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/sound-healing-instruments/crystals.webp",
        alt: "Natural clear quartz crystal point with smooth moonstone and green stone on slate",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "sound-healing-mallets",
    slug: "sound-healing-mallets",
    name: "Sound Healing Mallets",
    categoryId: "sound-healing-instruments",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/sound-healing-instruments/sound-healing-mallets.webp",
        alt: "Suede-wrapped wooden striker mallet resting beside a bronze singing bowl on wood",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "tuning-forks",
    slug: "tuning-forks",
    name: "Tuning Forks",
    categoryId: "sound-healing-instruments",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/sound-healing-instruments/tuning-forks.webp",
        alt: "Weighted silver acoustic tuning fork paired with a wooden activator mallet",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "tingsha-bells",
    slug: "tingsha-bells",
    name: "Tingsha Bells",
    categoryId: "sound-healing-instruments",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/sound-healing-instruments/tingsha-bells.webp",
        alt: "Pair of traditional embossed brass Tibetan tingsha chimes suspended on leather cords",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "meditation-bells",
    slug: "meditation-bells",
    name: "Meditation Bells",
    categoryId: "sound-healing-instruments",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/sound-healing-instruments/meditation-bells.webp",
        alt: "Minimal vintage brass bell suspended quietly against a sunlit sage-green and cream wall",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "sound-healing-accessories",
    slug: "sound-healing-accessories",
    name: "Sound Healing Accessories",
    categoryId: "sound-healing-instruments",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/sound-healing-instruments/sound-healing-accessories.webp",
        alt: "Carved brass singing bowl with wooden striker, tea lights, and raw quartz minerals",
        width: 1600,
        height: 1200,
      },
    ],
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
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/meditation-wellness/meditation-mala.webp",
        alt: "Matte white bead meditation mala strand finished with a soft cotton tassel on neutral stone",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "meditation-journals",
    slug: "meditation-journals",
    name: "Meditation Journals",
    categoryId: "meditation-wellness",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/meditation-wellness/meditation-journals.webp",
        alt: "Open blank cream mindfulness journal styled with neutral kraft paper and cotton ribbon",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "affirmation-cards",
    slug: "affirmation-cards",
    name: "Affirmation Cards",
    categoryId: "meditation-wellness",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/meditation-wellness/affirmation-cards.webp",
        alt: "Minimal blank cream and kraft paper card standing on a natural wood slice beside smooth pebbles",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "gratitude-journals",
    slug: "gratitude-journals",
    name: "Gratitude Journals",
    categoryId: "meditation-wellness",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/meditation-wellness/gratitude-journals.webp",
        alt: "Open spiral cream gratitude notebook paired with a matching beige wooden pencil",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "incense-holders",
    slug: "incense-holders",
    name: "Incense Holders",
    categoryId: "meditation-wellness",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/meditation-wellness/incense-holders.webp",
        alt: "Minimalist ribbed white ceramic incense holder holding an aromatic stick in warm sunlight",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "meditation-candles",
    slug: "meditation-candles",
    name: "Meditation Candles",
    categoryId: "meditation-wellness",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/meditation-wellness/meditation-candles.webp",
        alt: "Ribbed glass candle vessel and matte clay bud vase arranged on an oak wood tray",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "eye-pillows",
    slug: "eye-pillows",
    name: "Eye Pillows",
    categoryId: "meditation-wellness",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/meditation-wellness/eye-pillows.webp",
        alt: "Soft heather grey fabric relaxation eye pillow resting gently on folded white linen",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "relaxation-accessories",
    slug: "relaxation-accessories",
    name: "Relaxation Accessories",
    categoryId: "meditation-wellness",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/meditation-wellness/relaxation-accessories.webp",
        alt: "Amber essential oil bottle, rolled cotton towels, wooden brush, and dried grasses on a tray",
        width: 1200,
        height: 900,
      },
    ],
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
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/wellness-gift-hampers/yoga-starter-kit.webp",
        alt: "Practice mat paired neatly with a matching set of two solid wooden yoga blocks",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "meditation-gift-box",
    slug: "meditation-gift-box",
    name: "Meditation Gift Box",
    categoryId: "wellness-gift-hampers",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/wellness-gift-hampers/meditation-gift-box.webp",
        alt: "Unbranded kraft presentation gift box holding a woven natural linen drawstring pouch",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "sound-healing-gift-box",
    slug: "sound-healing-gift-box",
    name: "Sound Healing Gift Box",
    categoryId: "wellness-gift-hampers",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/wellness-gift-hampers/sound-healing-gift-box.webp",
        alt: "Brass singing bowl seated on a woven cushion with a wooden suede mallet on a light stone surface",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "self-care-hamper",
    slug: "self-care-hamper",
    name: "Self-Care Hamper",
    categoryId: "wellness-gift-hampers",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/wellness-gift-hampers/self-care-hamper.webp",
        alt: "Sage-tinted botanical bar soap, poured jar candle, wooden dry brush, and oatmeal cloth",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "corporate-wellness-gifts",
    slug: "corporate-wellness-gifts",
    name: "Corporate Wellness Gifts",
    categoryId: "wellness-gift-hampers",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/wellness-gift-hampers/corporate-wellness-gifts.webp",
        alt: "Structured ivory presentation gift box finished cleanly with a deep forest-green ribbon",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "customized-gift-hampers",
    slug: "customized-gift-hampers",
    name: "Customized Gift Hampers",
    categoryId: "wellness-gift-hampers",
    kind: "physical",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/wellness-gift-hampers/customized-gift-hampers.webp",
        alt: "Curated kraft gift tray styled with a natural stone facial roller and wooden brush",
        width: 1600,
        height: 1200,
      },
    ],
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
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/digital-products/yoga-e-books.webp",
        alt: "Digital e-reader resting on a warm knit throw beside a ceramic mug and soft dried blossoms",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "guided-meditation-audio",
    slug: "guided-meditation-audio",
    name: "Guided Meditation Audio",
    categoryId: "digital-products",
    kind: "digital",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/digital-products/guided-meditation-audio.webp",
        alt: "Minimal over-ear headphones resting calmly on soft pleated cotton bedding",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "yoga-practice-guides",
    slug: "yoga-practice-guides",
    name: "Yoga Practice Guides",
    categoryId: "digital-products",
    kind: "digital",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/digital-products/yoga-practice-guides.webp",
        alt: "Flatlay of open study planners, spiral notebooks, and wooden pencils on a clean neutral surface",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "self-healing-workbooks",
    slug: "self-healing-workbooks",
    name: "Self-Healing Workbooks",
    categoryId: "digital-products",
    kind: "digital",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/digital-products/self-healing-workbooks.webp",
        alt: "Opened blank reflection notebook with a wooden pencil alongside a sage journal on a desk",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "affirmation-e-books",
    slug: "affirmation-e-books",
    name: "Affirmation E-Books",
    categoryId: "digital-products",
    kind: "digital",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/digital-products/affirmation-e-books.webp",
        alt: "White digital e-reader resting diagonally across soft warm beige cotton sheets",
        width: 1600,
        height: 1200,
      },
    ],
    buyEnabled: false,
  },
  {
    id: "online-yoga-programs",
    slug: "online-yoga-programs",
    name: "Online Yoga Programs",
    categoryId: "digital-products",
    kind: "digital",
    enabled: true,
    // PLACEHOLDER stock photo, replace with own product photo
    images: [
      {
        src: "/products/digital-products/online-yoga-programs.webp",
        alt: "Practitioner seated cross-legged in forest green leggings on an earthy green yoga mat in front of an open laptop",
        width: 1600,
        height: 1200,
      },
    ],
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
