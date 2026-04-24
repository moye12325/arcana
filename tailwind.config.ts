import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0e0b18",
        parchment: "#f5f0e8",
        gold: "#b8955a",
        mystic: "#2a1f4e"
      },
      fontFamily: {
        display: ["serif"],
        body: ["serif"]
      }
    }
  },
  plugins: []
};

export default config;
