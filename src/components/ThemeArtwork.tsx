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
    </svg>
  );
}

export function BotanicalCornerAccent({
  side = "right",
  className = "",
}: {
  side?: "left" | "right";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 180 220"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute hidden md:block text-[#5A6F5E] ${
        side === "left" ? "-left-6 scale-x-[-1]" : "-right-4"
      } ${className}`}
    >
      <path
        d="M155 198 C 144 126, 114 68, 56 22"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />
      <path
        d="M128 118 C 96 114, 72 96, 66 72 C 95 72, 119 91, 128 118 Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.42"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <path
        d="M144 152 C 109 152, 85 135, 79 112 C 108 110, 133 128, 144 152 Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.42"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <path
        d="M98 76 C 72 68, 55 51, 52 30 C 78 34, 94 50, 98 76 Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.42"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <path
        d="M148 92 C 165 78, 174 56, 174 36 C 156 44, 144 64, 148 92 Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.34"
        fill="currentColor"
        fillOpacity="0.12"
      />
    </svg>
  );
}

export function LotusLeafWatermark() {
  return (
    <svg
      viewBox="0 0 280 280"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute -right-10 bottom-4 hidden h-64 w-64 text-[#708172] lg:block"
    >
      {/* Subtle lotus blossom outline */}
      <g stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.3">
        <path d="M140 52 C164 82, 168 122, 140 156 C112 122, 116 82, 140 52 Z" />
        <path d="M140 156 C100 138, 72 104, 80 68 C108 82, 128 118, 140 156 Z" />
        <path d="M140 156 C180 138, 208 104, 200 68 C172 82, 152 118, 140 156 Z" />
        <path d="M140 156 C86 154, 48 134, 42 102 C76 106, 112 126, 140 156 Z" />
        <path d="M140 156 C194 154, 232 134, 238 102 C204 106, 168 126, 140 156 Z" />
      </g>
      {/* Lower sage stem and leaves */}
      <path
        d="M210 264 C192 222, 166 196, 134 176"
        stroke="currentColor"
        strokeOpacity="0.32"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M178 214 C150 218, 126 208, 116 190 C142 184, 166 194, 178 214 Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeOpacity="0.32"
        strokeWidth="1"
      />
      <path
        d="M196 238 C222 226, 240 206, 246 184 C222 188, 204 208, 196 238 Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeOpacity="0.32"
        strokeWidth="1"
      />
    </svg>
  );
}

export function SmallLotusMark({ className = "h-6 w-12" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M32 6 C37 12, 38 20, 32 27 C26 20, 27 12, 32 6 Z" />
      <path d="M32 27 C22 24, 16 17, 17 10 C24 13, 29 19, 32 27 Z" />
      <path d="M32 27 C42 24, 48 17, 47 10 C40 13, 35 19, 32 27 Z" />
      <path d="M32 27 C18 28, 9 23, 7 17 C15 17, 24 21, 32 27 Z" />
      <path d="M32 27 C46 28, 55 23, 57 17 C49 17, 40 21, 32 27 Z" />
    </svg>
  );
}

export function BenefitLineIcon({
  name,
  className = "h-9 w-9",
}: {
  name: "calm" | "stillness" | "balance" | "awareness";
  className?: string;
}) {
  switch (name) {
    case "calm":
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M24 10 C29 17, 30 27, 24 35 C18 27, 19 17, 24 10 Z" />
          <path d="M24 35 C15 31, 9 23, 10 15 C17 18, 21 25, 24 35 Z" />
          <path d="M24 35 C33 31, 39 23, 38 15 C31 18, 27 25, 24 35 Z" />
          <path d="M24 35 C12 36, 5 31, 4 24 C11 24, 18 28, 24 35 Z" />
          <path d="M24 35 C36 36, 43 31, 44 24 C37 24, 30 28, 24 35 Z" />
        </svg>
      );
    case "stillness":
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="15" />
          <path d="M24 9 A7.5 7.5 0 0 1 24 24 A7.5 7.5 0 0 0 24 39" />
          <circle cx="24" cy="16.5" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="24" cy="31.5" r="2.2" />
        </svg>
      );
    case "balance":
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M24 38 C24 38 9 28.5 9 18.5 C9 13.5 13 10 17.5 10 C20.6 10 22.8 11.7 24 14 C25.2 11.7 27.4 10 30.5 10 C35 10 39 13.5 39 18.5 C39 28.5 24 38 24 38 Z" />
        </svg>
      );
    case "awareness":
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="7.5" />
          <path d="M24 7v5M24 36v5M7 24h5M36 24h5M12 12l3.5 3.5M32.5 32.5L36 36M36 12l-3.5 3.5M15.5 32.5L12 36" />
        </svg>
      );
  }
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
          fill="#1B3025"
        />
      </svg>
      <div className="bg-[#1B3025] px-4 py-5 text-center sm:py-6">
        <p className="font-ui text-xs uppercase tracking-[0.28em] text-[#F7F2E9] sm:text-sm sm:tracking-[0.34em]">
          {text}
        </p>
      </div>
    </section>
  );
}
