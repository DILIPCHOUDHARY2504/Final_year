import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ethereal: {
          dark: "#0a0c10",
          darker: "#06080a",
          card: "#12141c",
          border: "rgba(255, 255, 255, 0.08)",
          primary: "#9b8bf4",
          secondary: "#b6acfa",
          glow: "rgba(155, 139, 244, 0.15)",
          text: "#f0f0f5",
          muted: "#888c96",
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-ethereal": "linear-gradient(to bottom right, #0a0c10, #12141c)",
      },
      borderRadius: {
        "xl": "12px",
        "2xl": "16px",
        "full": "9999px",
      },
    },
  },
  plugins: [],
};
export default config;
