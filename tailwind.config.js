/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Core clinical palette — deliberately cooler and deeper than a generic
        // "medical blue" default, so readouts (BMI, BP) have somewhere to pop from.
        ink: {
          900: "#0F1D2A", // primary text
          700: "#233746",
          500: "#5B7280", // secondary text
          300: "#9AABB5",
          100: "#E4EAEE",
        },
        surface: {
          50: "#F6FAFB", // app background
          100: "#FFFFFF", // card surface
        },
        teal: {
          50: "#EAF7F5",
          100: "#CFEEE9",
          400: "#2FA79A",
          500: "#0E7C86", // primary brand
          600: "#0A5F68",
          700: "#08484F",
        },
        clinicalBlue: {
          50: "#EAF1FB",
          400: "#3E7BC4",
          500: "#2563A6", // secondary brand / links
          600: "#1E4F86",
        },
        vital: {
          normal: "#15803D",
          normalBg: "#E9F7EF",
          elevated: "#C2410C",
          elevatedBg: "#FDEEE4",
          critical: "#B91C1C",
        },
      },
      fontFamily: {
        // Display face: Lexend — clear, rounded, built for readability, used
        // sparingly for section titles so the app feels approachable, not clinical-cold.
        display: ["Lexend", "ui-sans-serif", "system-ui", "sans-serif"],
        // Body/UI face: Inter — neutral, dense-legible workhorse for forms.
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        // Readout face: IBM Plex Mono — gives BMI / BP numbers an "instrument
        // display" feel, the app's one recurring signature motif.
        mono: ["IBM Plex Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 29, 42, 0.04), 0 8px 24px -12px rgba(15, 29, 42, 0.12)",
        cardHover: "0 2px 4px rgba(15, 29, 42, 0.06), 0 12px 32px -12px rgba(15, 29, 42, 0.16)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: 0, transform: "translateY(4px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        "pulse-dot": {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.35 },
        },
      },
      animation: {
        "fade-in": "fade-in 0.18s ease-out",
        "pulse-dot": "pulse-dot 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
