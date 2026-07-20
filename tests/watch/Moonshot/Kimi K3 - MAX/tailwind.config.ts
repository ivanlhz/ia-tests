import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#080706",
          soft: "#11100E",
          warm: "#171512",
        },
        bone: {
          DEFAULT: "#F4F0E8",
          dim: "rgba(244, 240, 232, 0.62)",
          faint: "rgba(244, 240, 232, 0.38)",
        },
        champagne: {
          DEFAULT: "#C8A66A",
          bright: "#E2C98F",
          dim: "rgba(200, 166, 106, 0.55)",
          line: "rgba(200, 166, 106, 0.22)",
        },
        steel: "#A6A7A3",
        ruby: "#8E1D2C",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Helvetica Neue", "Arial", "sans-serif"],
      },
      letterSpacing: {
        label: "0.32em",
        wide2: "0.18em",
      },
      transitionTimingFunction: {
        luxe: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        scrollhint: {
          "0%": { transform: "translateY(-100%)" },
          "55%": { transform: "translateY(0%)" },
          "100%": { transform: "translateY(100%)" },
        },
        loaderpulse: {
          "0%, 100%": { opacity: "0.35" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        scrollhint: "scrollhint 2.2s cubic-bezier(0.65, 0, 0.35, 1) infinite",
        loaderpulse: "loaderpulse 1.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
