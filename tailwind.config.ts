import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"] },
      colors: {
        brand: {
          50: "#fdf6ee", 100: "#f8e6cf", 200: "#f0cc9f", 300: "#e6ab6b", 400: "#d88b42",
          500: "#c2702e", 600: "#a85a20", 700: "#86461a", 800: "#5f3214", 900: "#3b2210",
        },
        ink: "#1c1917",
      },
      boxShadow: {
        soft: "0 2px 12px -2px rgb(59 34 16 / 0.08)",
        lift: "0 18px 40px -12px rgb(59 34 16 / 0.25)",
      },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
        blob: {
          "0%,100%": { transform: "translate(0,0) scale(1)" },
          "33%": { transform: "translate(30px,-40px) scale(1.1)" },
          "66%": { transform: "translate(-20px,20px) scale(0.95)" },
        },
        "fade-up": { from: { opacity: "0", transform: "translateY(16px)" }, to: { opacity: "1", transform: "none" } },
        "slide-in": { from: { transform: "translateX(100%)" }, to: { transform: "none" } },
        "slide-up": { from: { opacity: "0", transform: "translate(-50%, 20px)" }, to: { opacity: "1", transform: "translate(-50%, 0)" } },
        pop: { "0%": { transform: "scale(1)" }, "40%": { transform: "scale(1.35)" }, "100%": { transform: "scale(1)" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        shine: { from: { transform: "translateX(-120%) skewX(-20deg)" }, to: { transform: "translateX(220%) skewX(-20deg)" } },
        progress: { from: { width: "100%" }, to: { width: "0%" } },
      },
      animation: {
        float: "float 4s ease-in-out infinite",
        blob: "blob 12s ease-in-out infinite",
        "fade-up": "fade-up .5s ease-out both",
        "slide-in": "slide-in .3s cubic-bezier(.2,.8,.2,1)",
        "slide-up": "slide-up .3s ease-out both",
        pop: "pop .35s ease-out",
        marquee: "marquee 30s linear infinite",
        shine: "shine .8s ease-out",
        progress: "progress 2.5s linear forwards",
      },
    },
  },
  plugins: [],
};
export default config;
