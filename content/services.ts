export type ServiceMode = "Online" | "Offline" | "Home";

export type ServiceEnquiryKind = "booking" | "corporate" | "retreat";

export interface ServiceScheduleSlot {
  days: string;
  time: string;
  mode: ServiceMode;
  locationNote?: string;
}

export interface MediaImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  objectPosition?: string;
  aspect?: "landscape" | "portrait";
}

export interface ServiceCategory {
  id: string;
  title: string;
  summary: string;
  defaultEnquiryKind: ServiceEnquiryKind;
  image?: MediaImage;
}

export interface ServiceItem {
  slug: string;
  categoryId: string;
  title: string;
  enabled: boolean;
  needsClientConfirmation?: string;
  modes: readonly ServiceMode[];
  summary: string;
  whoItIsFor: string;
  whatToExpect: readonly string[];
  enquiryKind: ServiceEnquiryKind;
  legacyClassIds?: readonly string[];
  priceInr?: number;
  duration: string;
  schedule: readonly ServiceScheduleSlot[];
  image?: MediaImage;
}

export const serviceCategories: readonly ServiceCategory[] = [
  {
    id: "yoga-wellness",
    title: "Yoga & Wellness",
    summary:
      "Guided yoga sessions tailored to women, men, kids, beginners, seniors, and expecting mothers.",
    defaultEnquiryKind: "booking",
    image: {
      src: "/founder/IMG-20261003-WA0032.jpg.jpeg",
      alt: "Ojaswani Sharma practicing a crescent lunge yoga posture outdoors on a yoga mat",
      width: 1280,
      height: 720,
      objectPosition: "50% 45%",
      aspect: "landscape",
    },
  },
  {
    id: "sound-healing",
    title: "Sound Healing",
    summary:
      "Acoustic sound bath and singing bowl listening sessions centered on calm, rest, and awareness.",
    defaultEnquiryKind: "booking",
    image: {
      src: "/founder/WhatsApp Image 2026-12-13 at 6.44.57 PM.jpeg",
      alt: "Handcrafted Tibetan singing bowls, striker mallet, drum, and cushions arranged in the studio",
      width: 1280,
      height: 720,
      objectPosition: "35% 58%",
      aspect: "landscape",
    },
  },
  {
    id: "fitness-movement",
    title: "Fitness & Movement",
    summary:
      "Energetic movement and group fitness formats designed to build stamina and joyful consistency.",
    defaultEnquiryKind: "booking",
    image: {
      src: "/founder/WhatsApp Image 2026-12-13 at 6.24.15 PM.jpeg",
      alt: "Ojaswani Sharma practicing a standing forward fold posture on a yoga mat",
      width: 1600,
      height: 900,
      objectPosition: "50% 50%",
      aspect: "landscape",
    },
  },
  {
    id: "corporate-wellness",
    title: "Corporate Wellness",
    summary:
      "Mindful movement, breathwork, meditation, and sound relaxation sessions curated for teams.",
    defaultEnquiryKind: "corporate",
  },
  {
    id: "retreats-experiences",
    title: "Retreats & Experiences",
    summary:
      "Immersive weekend, private group, yoga, and sound healing experiences focused on quiet renewal.",
    defaultEnquiryKind: "retreat",
    image: {
      src: "/founder/IMG-20261003-WA0032.jpg.jpeg",
      alt: "Outdoor yoga practice framed by green trees for retreat sessions",
      width: 1280,
      height: 720,
      objectPosition: "50% 45%",
      aspect: "landscape",
    },
  },
  {
    id: "booking-types",
    title: "Booking Types",
    summary:
      "Flexible session formats including online live classes, Rajkot studio batches, and home visits.",
    defaultEnquiryKind: "booking",
  },
] as const;

export const serviceItems: readonly ServiceItem[] = [
  // Yoga & Wellness
  {
    slug: "yoga-classes",
    categoryId: "yoga-wellness",
    title: "Yoga Classes",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Daily mindful yoga sessions focused on posture, breath, flexibility, and calm.",
    whoItIsFor: "Adults looking for a balanced, consistent yoga routine.",
    whatToExpect: [
      "Warm-up postures paired with steady breathing.",
      "Guided alignment options for varying experience levels.",
      "Closing relaxation for mindful rest.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
    image: {
      src: "/founder/IMG-20261003-WA0032.jpg.jpeg",
      alt: "Guided crescent lunge yoga posture practiced outdoors",
      width: 1280,
      height: 720,
      aspect: "landscape",
    },
  },
  {
    slug: "womens-yoga",
    categoryId: "yoga-wellness",
    title: "Women's Yoga",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Yoga sessions for women focused on fitness, relaxation, and everyday wellbeing.",
    whoItIsFor: "Women seeking a supportive batch for movement, breathwork, and balance.",
    whatToExpect: [
      "Structured movement and core stability practices.",
      "Paced breathing to support calm and steadiness.",
      "Small-group attention both online and in Rajkot.",
    ],
    enquiryKind: "booking",
    legacyClassIds: ["yoga-women"],
    duration: "",
    schedule: [],
    image: {
      src: "/founder/IMG-20261003-WA0030.jpg.jpeg",
      alt: "Camel posture backbend practice on a yoga mat",
      width: 720,
      height: 1280,
      objectPosition: "50% 56%",
      aspect: "portrait",
    },
  },
  {
    slug: "mens-yoga",
    categoryId: "yoga-wellness",
    title: "Men's Yoga",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Yoga sessions for men focused on mobility, core strength, fitness, and relaxation.",
    whoItIsFor: "Men building joint mobility, posture awareness, and consistent self-care.",
    whatToExpect: [
      "Foundational postures focusing on hips, shoulders, and spine.",
      "Steady breath awareness techniques.",
      "Unrushed cool-down at the end of practice.",
    ],
    enquiryKind: "booking",
    legacyClassIds: ["yoga-men"],
    duration: "",
    schedule: [],
  },
  {
    slug: "kids-yoga",
    categoryId: "yoga-wellness",
    title: "Kids Yoga",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Engaging yoga sessions for children encouraging healthy movement, posture, and focus.",
    whoItIsFor: "Children and young learners, enrolled by a parent or guardian.",
    whatToExpect: [
      "Age-friendly postures presented in an encouraging rhythm.",
      "Simple breathing games for attention and calm.",
      "Safe, attentive guidance for young bodies.",
    ],
    enquiryKind: "booking",
    legacyClassIds: ["yoga-kids"],
    duration: "",
    schedule: [],
  },
  {
    slug: "beginners-yoga",
    categoryId: "yoga-wellness",
    title: "Beginners Yoga",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Step-by-step foundational yoga for newcomers learning posture and conscious breathing.",
    whoItIsFor: "First-time practitioners starting yoga from scratch without prior flexibility needed.",
    whatToExpect: [
      "Clear explanation of foundational yoga poses and transitions.",
      "Props and gentle modifications tailored to your comfort.",
      "Calm breathwork basics you can continue daily.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
    image: {
      src: "/founder/WhatsApp Image 2026-12-13 at 6.24.15 PM.jpeg",
      alt: "Foundational standing forward fold posture on a yoga mat",
      width: 1600,
      height: 900,
      aspect: "landscape",
    },
  },
  {
    slug: "hatha-yoga",
    categoryId: "yoga-wellness",
    title: "Hatha Yoga",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Traditional paced Hatha yoga practice combining held postures, breathwork, and awareness.",
    whoItIsFor: "Practitioners who appreciate mindful pacing, alignment, and deliberate breathing.",
    whatToExpect: [
      "Balanced sequence of classical standing and seated postures.",
      "Conscious pranayama breathwork.",
      "Seated mindfulness or guided rest.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
    image: {
      src: "/founder/IMG-20261003-WA0030.jpg.jpeg",
      alt: "Traditional Ustrasana backbend practiced outdoors",
      width: 720,
      height: 1280,
      objectPosition: "50% 56%",
      aspect: "portrait",
    },
  },
  {
    slug: "gentle-yoga",
    categoryId: "yoga-wellness",
    title: "Gentle Yoga",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Slow, low-impact movement paired with soothing breath for comfort and relaxation.",
    whoItIsFor: "Anyone preferring an unhurried, restorative pace over intense athletic flows.",
    whatToExpect: [
      "Unhurried floor and chair-supported posture options.",
      "Gentle mobility work focusing on comfort.",
      "Extended relaxation time.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
  },
  {
    slug: "senior-citizen-yoga",
    categoryId: "yoga-wellness",
    title: "Senior Citizen Yoga",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Supportive, accessible yoga adapted for balance, gentle joint mobility, and wellbeing.",
    whoItIsFor: "Older adults seeking safe, comfortable movement and mindful breathing.",
    whatToExpect: [
      "Adapted postures with wall or chair support as appropriate.",
      "Light breathing exercises at an easy tempo.",
      "Respectful, attentive pacing (consult your doctor if managing medical conditions).",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
  },
  {
    slug: "prenatal-yoga",
    categoryId: "yoga-wellness",
    title: "Prenatal Yoga",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Gentle prenatal movement and relaxation practice adapted for expecting mothers.",
    whoItIsFor: "Expecting mothers after medical clearance from their doctor.",
    whatToExpect: [
      "Trimester-aware gentle posture adaptations.",
      "Breathwork centered on calm and ease.",
      "Requires medical clearance before starting.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
  },

  // Sound Healing
  {
    slug: "one-to-one-sound-healing",
    categoryId: "sound-healing",
    title: "One-to-One Sound Healing",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Individual sound healing session resting comfortably with resonant bowls and calm focus.",
    whoItIsFor: "Individuals seeking quiet personal space for deep relaxation and stillness.",
    whatToExpect: [
      "Short check-in on personal comfort before the session.",
      "Acoustic resonance from singing bowls while you rest comfortably.",
      "Wellness practice focused on relaxation and calm; not medical treatment.",
    ],
    enquiryKind: "booking",
    legacyClassIds: ["sound-healing"],
    duration: "",
    schedule: [],
    image: {
      src: "/founder/WhatsApp Image 2026-12-13 at 6.44.58 PM.jpeg",
      alt: "Ojaswani Sharma seated in meditation posture with seven singing bowls and chime bars",
      width: 1280,
      height: 720,
      aspect: "landscape",
    },
  },
  {
    slug: "group-sound-bath",
    categoryId: "sound-healing",
    title: "Group Sound Bath",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Shared sound listening gathering where participants lie down or sit and unwind in stillness.",
    whoItIsFor: "Open to adults wishing to experience a peaceful group sound bath in Rajkot or online.",
    whatToExpect: [
      "Brief settling breath guidance at the start.",
      "Continuous layered sound waves while you rest on a mat.",
      "Gentle quiet transition back at the end.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
    image: {
      src: "/founder/WhatsApp Image 2026-12-13 at 6.44.57 PM.jpeg",
      alt: "Studio Tibetan singing bowls, striker mallet, drum, and floor bolster ready for group sound bath",
      width: 1280,
      height: 720,
      aspect: "landscape",
    },
  },
  {
    slug: "private-sound-healing",
    categoryId: "sound-healing",
    title: "Private Sound Healing",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Dedicated private sound relaxation session scheduled around your quiet preferences.",
    whoItIsFor: "Individuals or small private family groups seeking an unhurried private session.",
    whatToExpect: [
      "Private calm setting tailored to participant comfort.",
      "Singing bowl acoustic listening and slow breathing.",
      "Wellness relaxation experience.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
    image: {
      src: "/founder/WhatsApp Image 2026-12-13 at 6.44.58 PM.jpeg",
      alt: "Studio sound healing setup with Ojaswani Sharma",
      width: 1280,
      height: 720,
      aspect: "landscape",
    },
  },
  {
    slug: "couple-sound-healing",
    categoryId: "sound-healing",
    title: "Couple Sound Healing",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Shared calm sound healing session for two participants resting together in quiet resonance.",
    whoItIsFor: "Partners or close friends looking for a shared peaceful wellness session.",
    whatToExpect: [
      "Quiet shared setup in studio or online.",
      "Guided breathing followed by singing bowl resonance.",
      "Calm reflection space afterward.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
    image: {
      src: "/founder/WhatsApp Image 2026-12-13 at 6.44.57 PM.jpeg",
      alt: "Singing bowls and comfortable floor cushions arranged in the studio",
      width: 1280,
      height: 720,
      aspect: "landscape",
    },
  },
  {
    slug: "corporate-sound-healing",
    categoryId: "sound-healing",
    title: "Corporate Sound Healing",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Acoustic sound relaxation experience organized for workplace teams and wellness days.",
    whoItIsFor: "Organizations looking to host a restorative mindfulness break for employees.",
    whatToExpect: [
      "Flexible group seating or mat layout at office or venue.",
      "Guided breath arrival and group sound listening.",
      "Calm, non-medical workplace wellbeing format.",
    ],
    enquiryKind: "corporate",
    duration: "",
    schedule: [],
  },
  {
    slug: "singing-bowl-relaxation-sessions",
    categoryId: "sound-healing",
    title: "Singing Bowl Relaxation Sessions",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Focused singing bowl sessions supporting quiet rest, mindfulness, and calm.",
    whoItIsFor: "Beginners and regular yoga practitioners curious about Tibetan singing bowl sound.",
    whatToExpect: [
      "Introduction to how Tibetan singing bowl listening works.",
      "Comfortable lying or seated relaxation posture.",
      "Soothing harmonic resonance.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
    image: {
      src: "/founder/WhatsApp Image 2026-12-13 at 6.44.57 PM.jpeg",
      alt: "Handcrafted Tibetan singing bowls arranged on ivory studio linen",
      width: 1280,
      height: 720,
      aspect: "landscape",
    },
  },

  // Fitness & Movement
  {
    slug: "zumba-classes",
    categoryId: "fitness-movement",
    title: "Zumba Classes",
    enabled: false,
    needsClientConfirmation: "zumba-licence",
    modes: ["Online", "Offline"],
    summary: "Zumba fitness classes focused on movement and energetic routine.",
    whoItIsFor: "Adults interested in rhythmic group fitness.",
    whatToExpect: [
      "Music-driven cardio movement routines.",
      "Paced for group fitness enjoyment.",
    ],
    enquiryKind: "booking",
    legacyClassIds: ["zumba"],
    duration: "",
    schedule: [],
  },
  {
    slug: "dance-fitness",
    categoryId: "fitness-movement",
    title: "Dance Fitness",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Lively rhythm-based movement classes for stamina, coordination, and active fitness.",
    whoItIsFor: "Participants who enjoy upbeat group movement alongside yoga.",
    whatToExpect: [
      "Accessible rhythmic warm-up and cardio movement sets.",
      "Supportive, energetic group pacing.",
      "Cool-down stretches to conclude.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
  },
  {
    slug: "yoga-and-fitness-programs",
    categoryId: "fitness-movement",
    title: "Yoga & Fitness Programs",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Combined mobility, strength conditioning, and yoga practice for rounded weekly fitness.",
    whoItIsFor: "Adults wanting strength, stamina, and yoga flexibility within one routine.",
    whatToExpect: [
      "Structured conditioning movements paired with yoga flows.",
      "Breath-led transitions and posture work.",
      "Balanced weekly cadence.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
  },
  {
    slug: "group-fitness-sessions",
    categoryId: "fitness-movement",
    title: "Group Fitness Sessions",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Structured group workouts focused on active energy, stamina, and regular practice.",
    whoItIsFor: "Men and women who stay motivated in an encouraging small-group setting.",
    whatToExpect: [
      "Guided warm-up, active movement circuit, and cool-down.",
      "Adaptable intensity suited to everyday fitness goals.",
      "Available in Rajkot studio batches and online.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
  },

  // Corporate Wellness
  {
    slug: "corporate-yoga",
    categoryId: "corporate-wellness",
    title: "Corporate Yoga",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Guided workplace yoga supporting posture, mobility, and mindful pauses during work hours.",
    whoItIsFor: "Companies organizing recurring or one-off sessions for office and remote teams.",
    whatToExpect: [
      "Desk-friendly posture and shoulder/back release work.",
      "Short breathing breaks practical for workdays.",
      "Available onsite in Rajkot or online for distributed teams.",
    ],
    enquiryKind: "corporate",
    duration: "",
    schedule: [],
  },
  {
    slug: "workplace-meditation",
    categoryId: "corporate-wellness",
    title: "Workplace Meditation",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Guided attention and breathwork sessions helping teams pause and reset calmly.",
    whoItIsFor: "Corporate groups seeking short, accessible mindfulness sessions without mats required.",
    whatToExpect: [
      "Seated chair meditation and simple breathing anchors.",
      "Practical relaxation tools for busy schedules.",
      "Flexible session length discussed during booking.",
    ],
    enquiryKind: "corporate",
    duration: "",
    schedule: [],
  },
  {
    slug: "stress-management-workshops",
    categoryId: "corporate-wellness",
    title: "Stress Management Workshops",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Mindful breathing, gentle movement, and relaxation workshops for team calm and awareness.",
    whoItIsFor: "Organizations looking for interactive employee wellbeing workshops.",
    whatToExpect: [
      "Guided breath awareness and gentle posture stretches.",
      "Calm sound or guided relaxation segments.",
      "Non-medical workplace wellness education.",
    ],
    enquiryKind: "corporate",
    duration: "",
    schedule: [],
  },
  {
    slug: "sound-healing-at-workplace",
    categoryId: "corporate-wellness",
    title: "Sound Healing at Workplace",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "On-site or virtual sound listening experience bringing deep quiet rest to corporate teams.",
    whoItIsFor: "Offices hosting wellness retreats, team offsites, or quarterly pause sessions.",
    whatToExpect: [
      "Calm group setup at office conference room or offsite venue.",
      "Singing bowl listening session led by Ojaswani Sharma.",
      "Unhurried peaceful transition back to the day.",
    ],
    enquiryKind: "corporate",
    duration: "",
    schedule: [],
  },
  {
    slug: "employee-wellness-programs",
    categoryId: "corporate-wellness",
    title: "Employee Wellness Programs",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Recurring multi-session yoga, breathwork, and relaxation calendars for workplaces.",
    whoItIsFor: "HR and team leaders planning monthly or quarterly employee wellbeing initiatives.",
    whatToExpect: [
      "Combination of yoga, breathwork, and sound sessions.",
      "Tailored online or offline delivery cadence.",
      "Direct coordination via corporate enquiry.",
    ],
    enquiryKind: "corporate",
    duration: "",
    schedule: [],
  },
  {
    slug: "customized-corporate-packages",
    categoryId: "corporate-wellness",
    title: "Customized Corporate Packages",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Bespoke wellness days and ongoing team session plans shaped around your group size.",
    whoItIsFor: "Businesses seeking tailored formats across leadership offsites or all-hands wellness.",
    whatToExpect: [
      "Session blend matched to team schedule and format.",
      "Enquiry consultation based on team size and goals.",
      "Online or in-person delivery.",
    ],
    enquiryKind: "corporate",
    duration: "",
    schedule: [],
  },

  // Retreats & Experiences
  {
    slug: "yoga-retreats",
    categoryId: "retreats-experiences",
    title: "Yoga Retreats",
    enabled: true,
    modes: ["Offline"],
    summary: "Curated retreat gatherings centering on mindful yoga practice, breath, and rest.",
    whoItIsFor: "Practitioners wanting dedicated immersive days away from routine.",
    whatToExpect: [
      "Morning and evening guided yoga and breathwork.",
      "Unhurried time for quiet reflection and connection.",
      "Dates shared upon enquiry on WhatsApp or email.",
    ],
    enquiryKind: "retreat",
    duration: "",
    schedule: [],
    image: {
      src: "/founder/IMG-20261003-WA0032.jpg.jpeg",
      alt: "Outdoor yoga retreat posture framed by trees and open sky",
      width: 1280,
      height: 720,
      aspect: "landscape",
    },
  },
  {
    slug: "self-healing-retreats",
    categoryId: "retreats-experiences",
    title: "Self-Healing Retreats",
    enabled: true,
    modes: ["Offline"],
    summary: "Reflective retreat experiences combining mindful movement, sound, and inner awareness.",
    whoItIsFor: "Adults looking for an unhurried space for personal self-care and rest.",
    whatToExpect: [
      "Gentle yoga, guided meditation, and sound baths.",
      "Mindful practices centered on stillness and wellbeing.",
      "Non-medical reflective environment.",
    ],
    enquiryKind: "retreat",
    duration: "",
    schedule: [],
    image: {
      src: "/founder/WhatsApp Image 2026-12-13 at 6.44.58 PM.jpeg",
      alt: "Ojaswani Sharma seated with singing bowls and acoustic chimes",
      width: 1280,
      height: 720,
      aspect: "landscape",
    },
  },
  {
    slug: "sound-healing-retreats",
    categoryId: "retreats-experiences",
    title: "Sound Healing Retreats",
    enabled: true,
    modes: ["Offline"],
    summary: "Deeply restful retreat format dedicated to singing bowl sessions and mindful stillness.",
    whoItIsFor: "Participants drawn to acoustic sound bath immersion and gentle rest.",
    whatToExpect: [
      "Extended sound bath sessions and slow breath guidance.",
      "Quiet atmosphere designed for comfortable rest.",
      "Upcoming dates shared directly on WhatsApp.",
    ],
    enquiryKind: "retreat",
    duration: "",
    schedule: [],
    image: {
      src: "/founder/WhatsApp Image 2026-12-13 at 6.44.57 PM.jpeg",
      alt: "Graduated bronze Tibetan singing bowls, striker mallet, and cushion",
      width: 1280,
      height: 720,
      aspect: "landscape",
    },
  },
  {
    slug: "weekend-wellness-retreats",
    categoryId: "retreats-experiences",
    title: "Weekend Wellness Retreats",
    enabled: true,
    modes: ["Offline"],
    summary: "Short weekend immersions uniting movement, breath, sound, and mindful living.",
    whoItIsFor: "Working professionals and homemakers seeking a restorative weekend reset.",
    whatToExpect: [
      "Weekend-paced yoga, sound bath, and breathwork circles.",
      "Beginner-welcome instruction.",
      "Details shared when the next batch is open.",
    ],
    enquiryKind: "retreat",
    duration: "",
    schedule: [],
  },
  {
    slug: "womens-wellness-retreats",
    categoryId: "retreats-experiences",
    title: "Women's Wellness Retreats",
    enabled: true,
    modes: ["Offline"],
    summary: "Nurturing women-only gatherings devoted to gentle practice, rest, and community.",
    whoItIsFor: "Women looking for supportive pause days with yoga and sound relaxation.",
    whatToExpect: [
      "Supportive women-led yoga, breathwork, and sound bath.",
      "Space to slow down and reconnect.",
      "Register interest for upcoming Rajkot or regional retreats.",
    ],
    enquiryKind: "retreat",
    duration: "",
    schedule: [],
  },
  {
    slug: "private-group-retreats",
    categoryId: "retreats-experiences",
    title: "Private Group Retreats",
    enabled: true,
    modes: ["Offline"],
    summary: "Custom retreat sessions arranged for families, friend circles, or small communities.",
    whoItIsFor: "Private groups looking to host a dedicated half-day or multi-day wellness gathering.",
    whatToExpect: [
      "Custom mix of yoga, guided meditation, and sound bath.",
      "Scheduled around your group's preferred dates.",
      "Coordinated via direct retreat enquiry.",
    ],
    enquiryKind: "retreat",
    duration: "",
    schedule: [],
  },

  // Booking Types
  {
    slug: "online-yoga-classes",
    categoryId: "booking-types",
    title: "Online Yoga Classes",
    enabled: true,
    modes: ["Online"],
    summary: "Live interactive sessions from home with real-time posture and breathing guidance.",
    whoItIsFor: "Students across India and abroad preferring live guided practice from home.",
    whatToExpect: [
      "Live video sessions in scheduled group or private batches.",
      "Personal guidance and calm pacing.",
      "Easy online onboarding once batch timing is confirmed.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
  },
  {
    slug: "offline-yoga-classes",
    categoryId: "booking-types",
    title: "Offline Yoga Classes",
    enabled: true,
    modes: ["Offline"],
    summary: "In-person studio sessions in Rajkot offering direct guidance and serene ambiance.",
    whoItIsFor: "Participants in Rajkot looking for in-person studio classes.",
    whatToExpect: [
      "Focused batch sizes with attentive alignment cues.",
      "Studio location and timings shared directly upon enquiry.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
  },
  {
    slug: "home-yoga-sessions",
    categoryId: "booking-types",
    title: "Home Yoga Sessions",
    enabled: true,
    modes: ["Home"],
    summary: "In-home personal guidance arranged across Rajkot localities based on availability.",
    whoItIsFor: "Individuals or families preferring sessions taught at home in Rajkot.",
    whatToExpect: [
      "Practice shaped around your schedule and home space.",
      "Share only your locality name when enquiring; exact address is arranged after confirmation.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
  },
  {
    slug: "personal-one-to-one-sessions",
    categoryId: "booking-types",
    title: "Personal One-to-One Sessions",
    enabled: true,
    modes: ["Online", "Offline", "Home"],
    summary: "Private individualized yoga or sound sessions adapted to your pace and wellness goals.",
    whoItIsFor: "Anyone preferring dedicated private instruction online, at the studio, or at home.",
    whatToExpect: [
      "Custom session pace suited to your comfort and goals.",
      "Choice of yoga, breathwork, sound healing, or a combination.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
  },
  {
    slug: "group-sessions",
    categoryId: "booking-types",
    title: "Group Sessions",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Small-group yoga and sound healing batches for steady shared motivation.",
    whoItIsFor: "Participants who thrive practicing alongside a supportive group.",
    whatToExpect: [
      "Women's, men's, kids', and mixed adult sound batches.",
      "Consistent weekly schedule.",
    ],
    enquiryKind: "booking",
    duration: "",
    schedule: [],
  },
  {
    slug: "corporate-bookings",
    categoryId: "booking-types",
    title: "Corporate Bookings",
    enabled: true,
    modes: ["Online", "Offline"],
    summary: "Book single sessions or recurring wellbeing programs for workplaces and teams.",
    whoItIsFor: "Organizations planning team wellness calendars.",
    whatToExpect: [
      "Tailored session recommendation based on team size and mode.",
      "Direct follow-up on proposal details.",
    ],
    enquiryKind: "corporate",
    duration: "",
    schedule: [],
  },
  {
    slug: "retreat-registrations",
    categoryId: "booking-types",
    title: "Retreat Registrations",
    enabled: true,
    modes: ["Offline"],
    summary: "Register interest for upcoming OJASWANI yoga, self-healing, and sound retreats.",
    whoItIsFor: "Individuals and private groups seeking upcoming retreat announcements.",
    whatToExpect: [
      "Receive upcoming retreat dates and details as batches open.",
      "Direct support via WhatsApp or email.",
    ],
    enquiryKind: "retreat",
    duration: "",
    schedule: [],
  },
] as const;

export function getEnabledServices(): ServiceItem[] {
  return serviceItems.filter((item) => item.enabled);
}

export function getServicesByCategory(categoryId: string): ServiceItem[] {
  return serviceItems.filter((item) => item.enabled && item.categoryId === categoryId);
}

export function getServiceBySlug(categoryId: string, slug: string): ServiceItem | undefined {
  return serviceItems.find(
    (item) => item.enabled && item.categoryId === categoryId && item.slug === slug
  );
}

export function resolveServiceOrLegacy(idOrSlug: string | null | undefined): ServiceItem | undefined {
  if (!idOrSlug) return undefined;
  return serviceItems.find(
    (item) =>
      item.enabled &&
      (item.slug === idOrSlug || item.legacyClassIds?.includes(idOrSlug))
  );
}

export const legacyClassRedirects: ReadonlyArray<{
  source: string;
  destination: string;
}> = [
  { source: "/classes", destination: "/services" },
  { source: "/classes/yoga-women", destination: "/services/yoga-wellness/womens-yoga" },
  { source: "/classes/yoga-men", destination: "/services/yoga-wellness/mens-yoga" },
  { source: "/classes/yoga-kids", destination: "/services/yoga-wellness/kids-yoga" },
  {
    source: "/classes/sound-healing",
    destination: "/services/sound-healing/one-to-one-sound-healing",
  },
];
