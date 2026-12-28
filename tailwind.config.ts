import type { Config } from "tailwindcss";

/**
 * The Sofa Hub design system.
 * Brand palette (exact):
 *   Signature Coral #FF594F · Midnight Navy #151D32 · Soft Porcelain #F7F7F5 · Pure White #FFFFFF
 *   Graphite #292D38 · Soft Blush #FCE5E0 · Stone Grey #E7E2DA
 * Legacy token names (charcoal, linen, sand, stone, forest, clay, gold) are mapped onto the
 * new palette so every existing component picks up the brand consistently.
 */
const brand = {
  coral: "#FF594F",
  coralDeep: "#E54940",
  navy: "#151D32",
  navyDeep: "#0E1426",
  navySoft: "#232C45",
  ivory: "#F7F7F5", // Soft Porcelain (token name kept for compatibility)
  white: "#FFFFFF",
  graphite: "#292D38",
  blush: "#FCE5E0",
  stone: "#E7E2DA",
};

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        coral: { DEFAULT: brand.coral, deep: brand.coralDeep, blush: brand.blush },
        navy: { DEFAULT: brand.navy, deep: brand.navyDeep, soft: brand.navySoft },
        ivory: brand.ivory,
        porcelain: brand.ivory,
        platinum: "#E9E9E7", // Platinum Silver (announcement bar)
        graphite: brand.graphite,
        blush: brand.blush,
        stone: brand.stone,
        // Legacy names → brand palette
        charcoal: brand.graphite,
        linen: brand.ivory,
        sand: brand.ivory,
        forest: { DEFAULT: brand.navy, dark: brand.navyDeep, light: brand.navySoft },
        clay: brand.coralDeep,
        gold: brand.coral,
        whatsapp: "#25D366",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        sm: "2px",
        DEFAULT: "3px",
        md: "4px",
        lg: "4px",
        xl: "6px",
        "2xl": "6px",
        "3xl": "8px",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(21,29,50,0.05), 0 6px 18px -12px rgba(21,29,50,0.18)",
        lift: "0 2px 6px rgba(21,29,50,0.05), 0 22px 44px -26px rgba(21,29,50,0.30)",
      },
      screens: {
        xs: "420px",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-in": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.22,1,0.36,1) both",
        "fade-in": "fade-in 0.3s ease-out both",
        "slide-in": "slide-in 0.35s cubic-bezier(0.22,1,0.36,1) both",
        marquee: "marquee 30s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
