import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17212b",
        mist: "#eef7f6",
        teal: {
          50: "#e8fbf8",
          100: "#cbf4ee",
          500: "#12a99b",
          600: "#0d857c",
          700: "#0b6d68"
        },
        coral: "#f9735b"
      },
      boxShadow: {
        panel: "0 14px 45px rgba(23, 33, 43, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
