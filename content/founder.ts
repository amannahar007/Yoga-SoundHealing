export interface FounderPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface FounderContent {
  name: string;
  initials: string;
  role: string;
  heading: string;
  qualifications: readonly string[];
  photo: FounderPhoto | null;
  introductionParagraphs: readonly string[];
  storyHeading: string;
  storyParagraphs: readonly string[];
  expertise: readonly string[];
  philosophyParagraphs: readonly string[];
  vision: string;
  brandLine: string;
  signOffLines: readonly string[];
}

export const founderContent: FounderContent = {
  name: "Ojaswani Sharma",
  initials: "OS",
  role: "Founder | Yoga & Sound Healing Practitioner",
  heading: "A Journey Towards Balance, Awareness & Inner Well-being",
  qualifications: [
    "200-Hour Yoga Teacher Training, Rishikesh, India",
    "Sound Healing training, Naad Sanjeevani",
  ],
  photo: {
    src: "/founder/ojaswani-sharma.webp",
    alt: "Ojaswani Sharma smiling beside a green trailing plant and glowing salt lamp",
    width: 900,
    height: 1200,
  },
  introductionParagraphs: [
    "Every meaningful journey begins with a desire to discover something deeper. For Ojaswani Sharma, that journey began with yoga, a path that gradually evolved into a deeper exploration of mindful living, sound healing and holistic well-being.",
    "With a 200-Hour Yoga Teacher Training certification from Rishikesh, India, and professional Sound Healing training from Naad Sanjeevani, she has developed an approach that brings together the traditional wisdom of yoga and the calming experience of sound.",
    "Her journey is driven by a simple belief: wellness is not just about physical fitness; it is also about creating space for awareness, balance and a deeper connection with oneself.",
  ],
  storyHeading: "The Story Behind OJASWANI",
  storyParagraphs: [
    "OJASWANI was envisioned as more than just a yoga and sound healing space. It was created with the intention of bringing different dimensions of wellness together under one identity.",
    "From mindful yoga practices and guided meditation to individual sound healing sessions, group experiences, wellness workshops and retreats, OJASWANI aims to create meaningful experiences for people at different stages of life.",
    "The vision is to make wellness welcoming, accessible and a natural part of everyday living.",
  ],
  expertise: [
    "Yoga & Mindful Movement",
    "Hatha Yoga & Beginner-Friendly Practices",
    "Sound Healing & Tibetan Singing Bowl Sessions",
    "Guided Meditation & Relaxation",
    "Breathwork & Mindfulness",
    "Personal One-to-One Sessions",
    "Group Yoga & Sound Healing Experiences",
    "Kids, Women's & Men's Yoga",
    "Corporate Wellness Experiences",
    "Self-Healing Workshops & Wellness Retreats",
    "Online & Offline Wellness Programs",
  ],
  philosophyParagraphs: [
    "Ojaswani believes that every individual deserves time and space to reconnect with themselves.",
    "Her approach is centred around mindful movement, conscious breathing, sound, relaxation and consistent self-care.",
    "Rather than treating wellness as a destination, she sees it as a journey, one that can be experienced through small, meaningful moments every day.",
  ],
  vision:
    "To build OJASWANI into a wellness destination that brings together Yoga, Sound, Movement and Mindful Living, creating experiences that inspire people to reconnect with themselves and embrace a more balanced lifestyle.",
  brandLine: "Move with Awareness. Breathe with Intention. Reconnect with Yourself.",
  signOffLines: [
    "With warmth and purpose,",
    "Ojaswani Sharma",
    "Founder, OJASWANI",
    "Yoga & Sound Healing",
  ],
};
