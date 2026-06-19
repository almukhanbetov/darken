import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1C1C2E',
          light: '#2D2D45',
        },
        gold: {
          DEFAULT: '#C9A96E',
          light: '#DEC08A',
        },
        surface: '#F8F7F4',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Montserrat', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config
