interface CategoryIconProps {
  name: string;
  className?: string;
}

export function CategoryIcon({ name, className = "h-6 w-6 text-[var(--green)]" }: CategoryIconProps) {
  switch (name) {
    case "yoga-wellness":
    case "yoga-essentials":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <path d="M12 4c-2.5 3-2.5 6.5 0 9 2.5-2.5 2.5-6 0-9z" />
          <path d="M12 13c-3.5-1.5-5.5-4.5-5-8 2.8 1.2 4.5 4 5 8z" />
          <path d="M12 13c3.5-1.5 5.5-4.5 5-8-2.8 1.2-4.5 4-5 8z" />
          <path d="M4 15c3 1 6 1.5 8 1.5s5-.5 8-1.5" strokeLinecap="round" />
        </svg>
      );
    case "sound-healing":
    case "sound-healing-instruments":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <path d="M4 12a8 8 0 0 0 16 0H4z" />
          <path d="M9 19h6" strokeLinecap="round" />
          <path d="M8.5 7.5a5 5 0 0 1 7 0" strokeLinecap="round" />
          <path d="M6.5 5a8 8 0 0 1 11 0" strokeLinecap="round" />
        </svg>
      );
    case "fitness-movement":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <circle cx="12" cy="5.5" r="2" />
          <path d="M7 10.5c2-1 8-1 10 0M12 9.5v5l-3.5 5M12 14.5l3.5 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "corporate-wellness":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <rect x="4" y="7" width="16" height="12" rx="1.5" />
          <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" />
          <path d="M4 12h16" />
        </svg>
      );
    case "retreats-experiences":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <path d="M3 17h18" strokeLinecap="round" />
          <path d="M7 17a5 5 0 0 1 10 0" />
          <path d="M12 6v2M6.5 9.5l1.4 1.4M17.5 9.5l-1.4 1.4" strokeLinecap="round" />
        </svg>
      );
    case "booking-types":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <rect x="4" y="5" width="16" height="15" rx="1.5" />
          <path d="M8 3v4M16 3v4M4 10h16" strokeLinecap="round" />
        </svg>
      );
    case "courses":
    case "digital-products":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <path d="M4 6.5C4 5.67 4.67 5 5.5 5H11v14H5.5A1.5 1.5 0 0 1 4 17.5V6.5z" />
          <path d="M20 6.5C20 5.67 19.33 5 18.5 5H13v14h5.5a1.5 1.5 0 0 0 1.5-1.5V6.5z" />
        </svg>
      );
    case "ojaswani-clothing":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <path d="M8 5l4 2 4-2 3.5 3.5-2 2.5V19H6.5v-8l-2-2.5L8 5z" strokeLinejoin="round" />
        </svg>
      );
    case "meditation-wellness":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      );
    case "wellness-gift-hampers":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <rect x="4" y="9" width="16" height="11" rx="1.5" />
          <path d="M3 9h18M12 9v11" />
          <path d="M12 9c-1.5-3-4-3-4-1s2.5 2 4 1zm0 0c1.5-3 4-3 4-1s-2.5 2-4 1z" />
        </svg>
      );
    case "shop":
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <path d="M6 8h12l1 12H5L6 8z" strokeLinejoin="round" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </svg>
      );
  }
}
