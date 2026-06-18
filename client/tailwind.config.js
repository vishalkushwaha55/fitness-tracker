/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      colors: {
        brand: {
          50: "#effcf8",
          100: "#d7f7ee",
          500: "#14b8a6",
          600: "#0d9488",
          700: "#0f766e"
        }
      }
    }
  },
  plugins: []
};
