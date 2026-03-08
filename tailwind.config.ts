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
        casino: ["var(--font-casino)", "serif"],
      },
      boxShadow: {
        card: "0 4px 6px -1px rgba(0,0,0,0.3), 0 2px 4px -2px rgba(0,0,0,0.2)",
        chip: "inset 0 -2px 4px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.2)",
      },
    },
  },
  plugins: [],
};
export default config;
