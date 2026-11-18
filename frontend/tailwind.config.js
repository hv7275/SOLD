/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        midnight: {
          DEFAULT: '#121B2E', // Dark midnight navy primary background
          surface: '#1A263E', // Slightly lighter slate navy card surface
          50: '#1e293b',
          100: '#17223b',
          900: '#121B2E',
          950: '#0c1322',
        },
        linen: {
          DEFAULT: '#F7F5F0', // Soft off-white / linen background
          50: '#FAF9F6',
          100: '#F0ECE1',
        },
        champagne: {
          DEFAULT: '#D4AF7A', // Champagne gold luxury accent
          light: '#e2c69d',
          dark: '#b68e56',
        },
        ocean: {
          DEFAULT: '#133B5C', // Deep ocean blue pill badge background
          border: '#1d4e77',
        },
        electric: {
          DEFAULT: '#3898EC', // Bright blue text inside ocean pill badges
        },
        terracotta: {
          DEFAULT: '#A65A3E', // Warm earthy accent
          hover: '#904d33',
        },
        khaki: {
          DEFAULT: '#6E6D59', // Olive khaki earthy accent
          light: '#83826b',
        },
        muted: {
          slate: '#94A3B8', // Muted slate body text
        },
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0284c7',
          600: '#0369a1',
          700: '#075985',
          800: '#0c4a6e',
          900: '#0f172a',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
