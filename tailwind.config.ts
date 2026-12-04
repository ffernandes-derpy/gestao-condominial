import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        tinta: { DEFAULT: "#0F2F3A", 2: "#16424F", 3: "#1F5868" },
        marca: { DEFAULT: "#0E7C86", escuro: "#0A5F67", claro: "#E1F2F3" },
        ambar: { DEFAULT: "#D98A1F", claro: "#FBF0DC" },
        fundo: "#F2F5F6",
        linha: "#DCE4E7",
      },
      fontFamily: { sans: ["var(--fonte)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
