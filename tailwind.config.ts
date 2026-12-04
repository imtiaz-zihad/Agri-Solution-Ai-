import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: {
    forest: "#164E3B", leaf: "#43A66A", harvest: "#B9DB78",
    ivory: "#F7F8F2", sage: "#E7EDE5", amber: "#D99B45" },
    fontFamily: { sans: ["'Hind Siliguri'", "system-ui", "sans-serif"] } } },
} satisfies Config;
