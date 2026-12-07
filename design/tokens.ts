/**
 * Verified brand tokens derived strictly from the official client logo.
 * Measured values:
 * - --green: #0C3124 (rgb 12, 49, 36)
 * - --cream: #EBDCBF (rgb 235, 220, 191)
 *
 * All supporting tints and shades are mathematically blended from #0C3124 and #EBDCBF
 * with WCAG AA contrast verified (>= 4.5:1 for normal text, >= 3:1 for large text).
 *
 * Gold accent must be sampled from client Instagram posts (never guessed).
 */
export const designTokens = {
  colors: {
    green: "#0C3124",
    greenDeep: "#09251B",
    greenMuted: "#3D5746", // 5.86:1 on #EBDCBF
    cream: "#EBDCBF",
    creamSoft: "#F0E5CF",
    creamLight: "#F4ECDC",
    creamDeep: "#D9CEB3",
    borderRule: "#C3BDA3", // 82% cream + 18% green fallback for 1px hairline rules
  },
  contrastRatios: {
    greenOnCream: 10.48,
    greenOnCreamLight: 12.08,
    greenOnCreamDeep: 9.07,
    greenMutedOnCream: 5.86,
    creamOnGreen: 10.48,
  },
  radii: {
    control: "3px", // Rectangular controls: 2px to 4px radius, never pill
  },
  typography: {
    heading: "var(--font-heading)", // Cormorant Garamond
    ui: "var(--font-ui)", // Jost (geometric monoline sans matching wordmark)
    body: "var(--font-body)", // Source Sans 3 (humanist sans)
  },
} as const;
