import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#15202b",
        brand: "#0f766e",
        signal: "#b45309"
      }
    }
  },
  plugins: []
};

export default config;
