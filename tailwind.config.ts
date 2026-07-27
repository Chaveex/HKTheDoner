import type { Config } from 'tailwindcss'

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'hk-noir': '#0a0a0a',
        'hk-orange': '#F5821F',
      },
    },
  },
  plugins: [],
} satisfies Config
