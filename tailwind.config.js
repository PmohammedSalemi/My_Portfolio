/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--c-bg-rgb) / <alpha-value>)",
        page: "rgb(var(--c-bg-rgb) / <alpha-value>)",
        accent: "rgb(var(--c-accent-rgb) / <alpha-value>)",
        body: "rgb(var(--c-text-rgb) / <alpha-value>)",
        ink: "rgb(var(--c-text-rgb) / <alpha-value>)",
        muted: "rgb(var(--c-muted-rgb) / <alpha-value>)",
        soft: "rgb(var(--c-muted-rgb) / <alpha-value>)",
        onaccent: "rgb(var(--c-onaccent-rgb) / <alpha-value>)",
      },
      fontFamily: {
        ar: ["var(--font-ibm-arabic)", "var(--font-tajawal)", "var(--font-cairo)", "sans-serif"],
        "ar-display": ["var(--font-cairo)", "var(--font-ibm-arabic)", "sans-serif"],
        en: ["var(--font-inter)", "var(--font-poppins)", "sans-serif"],
        "en-display": ["var(--font-space-grotesk)", "var(--font-poppins)", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      boxShadow: {
        glass: "0 18px 40px -18px rgba(10, 30, 90, 0.14)",
        "glow-accent": "0 0 40px -6px rgba(30, 99, 255, 0.28)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.95)", opacity: "0.7" },
          "70%": { transform: "scale(1.12)", opacity: "0" },
          "100%": { transform: "scale(1.12)", opacity: "0" },
        },
        ripple: {
          "0%": { transform: "scale(0)", opacity: "0.65" },
          "100%": { transform: "scale(3.2)", opacity: "0" },
        },
        shake: {
          "0%, 100%": { transform: "rotate(0deg)" },
          "20%": { transform: "rotate(-10deg)" },
          "40%": { transform: "rotate(10deg)" },
          "60%": { transform: "rotate(-6deg)" },
          "80%": { transform: "rotate(6deg)" },
        },
        "zoom-in": {
          "0%": { transform: "scale(0.92) translateY(12px)", opacity: "0" },
          "100%": { transform: "scale(1) translateY(0)", opacity: "1" },
        },
        "spin-slow": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        blink: {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" },
        },
      },
      animation: {
        float: "float 5s ease-in-out infinite",
        "pulse-ring": "pulse-ring 2.6s cubic-bezier(0.215, 0.61, 0.355, 1) infinite",
        ripple: "ripple 0.45s ease-out forwards",
        shake: "shake 0.45s ease-in-out",
        "zoom-in": "zoom-in 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "spin-slow": "spin-slow 18s linear infinite",
        blink: "blink 1s step-end infinite",
      },
    },
  },
  plugins: [],
};
