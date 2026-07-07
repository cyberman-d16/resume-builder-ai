/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f2f6ff",
          100: "#e6edff",
          200: "#c2d3ff",
          300: "#9db8ff",
          400: "#5d84ff",
          500: "#3358f4",
          600: "#2542d1",
          700: "#1e35a8",
          800: "#1a2c86",
          900: "#182667",
        },
      },
    },
  },
  plugins: [],
};
