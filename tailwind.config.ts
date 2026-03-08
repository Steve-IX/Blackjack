import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        felt: {
          DEFAULT: "#0d5c2e",
          dark: "#0a4a24",
          light: "#117a3d",
        },
        gold: {
          DEFAULT: "#d4af37",
          light: "#f4d03f",
          dark: "#b8860b",
        },
      },
      fontFamily: {
        casino: ["var(--font-casino)", "Cinzel", "serif"],
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 6px -1px rgba(0,0,0,0.3), 0 2px 4px -2px rgba(0,0,0,0.2)",
        chip: "inset 0 -2px 4px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.2)",
        "chip-3d":
          "inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -2px 4px rgba(0,0,0,0.35), 0 4px 6px -1px rgba(0,0,0,0.3)",
        "chip-hover": "0 6px 12px -2px rgba(0,0,0,0.4), 0 4px 8px -4px rgba(0,0,0,0.3)",
      },
    },
  },
  plugins: [],
};
export default config;
