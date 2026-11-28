import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { 50: "#fdf6ee", 100: "#f8e6cf", 500: "#c2702e", 600: "#a85a20", 700: "#86461a", 900: "#3b2210" },
        ink: "#1c1917",
      },
    },
  },
  plugins: [],
};
export default config;
