export function HeroWaveArcs() {
  return (
    <svg
      viewBox="0 0 800 520"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 h-full w-full max-w-[780px] opacity-60"
    >
      <path
        d="M170 520 C 170 280, 360 95, 620 95"
        stroke="var(--accent-rule)"
        strokeWidth="1.2"
        strokeOpacity="0.45"
      />
      <path
        d="M270 520 C 270 325, 430 165, 680 165"
        stroke="var(--cream-light)"
        strokeWidth="1.4"
        strokeOpacity="0.7"
      />
      <path
        d="M370 520 C 370 370, 505 235, 750 235"
        stroke="var(--accent-rule)"
        strokeWidth="1"
        strokeOpacity="0.35"
      />
    </svg>
  );
}

export function BotanicalCornerAccent() {
  return (
    <svg
      viewBox="0 0 180 220"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute -right-4 top-4 hidden h-44 w-36 text-[var(--green-muted)] opacity-20 md:block"
    >
      <path
        d="M155 190 C 145 120, 115 65, 60 22"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M126 116 C 95 112, 74 96, 68 74 C 95 74, 118 92, 126 116 Z"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path
        d="M142 146 C 110 146, 88 132, 82 110 C 110 108, 132 124, 142 146 Z"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path
        d="M98 76 C 72 68, 56 52, 54 32 C 78 36, 94 52, 98 76 Z"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="currentColor"
        fillOpacity="0.12"
      />
    </svg>
  );
}

export function SoundBowlIllustration() {
  return (
    <svg
      viewBox="0 0 280 220"
      fill="none"
      aria-hidden="true"
      className="mx-auto h-auto w-full max-w-[260px]"
    >
      {/* Acoustic harmonic rings */}
      <circle
        cx="140"
        cy="96"
        r="92"
        stroke="#C7B28A"
        strokeOpacity="0.18"
        strokeWidth="1"
      />
      <circle
        cx="140"
        cy="96"
        r="68"
        stroke="#C7B28A"
        strokeOpacity="0.28"
        strokeWidth="1"
      />
      <circle
        cx="140"
        cy="96"
        r="46"
        stroke="#EDE4D3"
        strokeOpacity="0.22"
        strokeWidth="1"
      />

      {/* Wooden striker mallet leaning across rim */}
      <path
        d="M162 46 L 194 94"
        stroke="#C7B28A"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M162 46 L 194 94"
        stroke="#EFE5CF"
        strokeOpacity="0.45"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Singing bowl body */}
      <path
        d="M66 98 H214 C212 144, 182 164, 140 164 C98 164, 68 144, 66 98 Z"
        fill="#234838"
        stroke="#C7B28A"
        strokeWidth="1.8"
      />
      <ellipse
        cx="140"
        cy="98"
        rx="74"
        ry="12"
        fill="#1B3C2E"
        stroke="#DEC89E"
        strokeWidth="1.6"
      />
      <ellipse
        cx="140"
        cy="98"
        rx="58"
        ry="6.5"
        stroke="#C7B28A"
        strokeOpacity="0.45"
        strokeWidth="1"
      />

      {/* Rim engraving & meditation cushion beneath */}
      <path
        d="M84 128 C 110 140, 170 140, 196 128"
        stroke="#C7B28A"
        strokeOpacity="0.4"
        strokeWidth="1"
      />
      <rect
        x="84"
        y="164"
        width="112"
        height="16"
        rx="8"
        fill="#0F291E"
        stroke="#C7B28A"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      <line
        x1="96"
        y1="172"
        x2="184"
        y2="172"
        stroke="#C7B28A"
        strokeOpacity="0.3"
        strokeWidth="1"
        strokeDasharray="3 4"
      />
    </svg>
  );
}

export function GreenWaveRibbon({ text }: { text: string }) {
  return (
    <section
      aria-label={text}
      className="relative overflow-hidden bg-[var(--cream)] pt-6"
    >
      <svg
        viewBox="0 0 1440 76"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="block h-10 w-full sm:h-14"
      >
        <path
          d="M0,44 C320,4 580,68 940,34 C1180,12 1320,38 1440,24 L1440,76 L0,76 Z"
          fill="#C7B28A"
          fillOpacity="0.32"
        />
        <path
          d="M0,52 C340,14 620,74 960,42 C1190,20 1330,46 1440,34 L1440,76 L0,76 Z"
          fill="#17382B"
        />
      </svg>
      <div className="bg-[#17382B] px-4 py-5 text-center sm:py-6">
        <p className="font-ui text-xs uppercase tracking-[0.28em] text-[#F6F1E7] sm:text-sm sm:tracking-[0.34em]">
          {text}
        </p>
      </div>
    </section>
  );
}
