/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // 🌌 Premium Palette
        premium: {
          bg: '#0F0F17',       // Main Background (Deep Navy)
          card: '#1A1A25',     // Widget Background
          purple: '#6C4DE6',   // Primary Purple
          indigo: '#5C3CFA',   // Secondary Indigo
          neon: '#00C0FF',     // Accent Blue
          teal: '#00D4A2',     // Accent Teal
          success: '#31D27C',  // Green
          fail: '#FF4A4A',     // Red
          warning: '#FFCC33'   // Yellow
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'], // Ensure you have a clean font
      }
    },
  },
  plugins: [],
}