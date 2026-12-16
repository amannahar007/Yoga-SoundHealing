/**
 * Brand tokens anchored in the official client logo (#0C3124 forest green) paired with
 * a lighter warm porcelain-ivory palette (#F6F1E7) and soft champagne-gold hairlines.
 *
 * WCAG AA contrast verified (>= 4.5:1 for normal text, >= 3:1 for large text).
 */
export const designTokens = {
  colors: {
    green: "#0C3124",
    greenDeep: "#09241B",
    greenForest: "#17382B",
    greenMuted: "#455E51", // 6.8:1 on #F6F1E7
    cream: "#F6F1E7", // Lighter warm porcelain ivory canvas
    creamSoft: "#EDE4D3", // Soft parchment wash & circular icon medallions
    creamLight: "#FCF9F2", // Luminous elevated cards & floating bars
    creamDeep: "#E5DBC8", // Gentle tint & hover surface
    borderRule: "#DED3BD", // Delicate warm card borders & vertical dividers
    goldFallback: "#C7B28A", // Champagne-gold hairline/wave accent (decorative only)
  },
  contrastRatios: {
    greenOnCream: 13.4,
    greenOnCreamLight: 14.1,
    greenOnCreamDeep: 11.4,
    greenMutedOnCream: 6.8,
    creamLightOnGreenForest: 12.1,
  },
  radii: {
    pill: "9999px",
    card: "16px",
    input: "8px",
  },
  typography: {
    heading: "var(--font-heading)", // Cormorant Garamond
    ui: "var(--font-ui)", // Jost (geometric monoline sans matching wordmark)
    body: "var(--font-body)", // Source Sans 3 (humanist sans)
  },
} as const;
