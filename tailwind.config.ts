import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--color-bg) / <alpha-value>)',
        card: 'rgb(var(--color-card) / <alpha-value>)',
        cardHover: 'rgb(var(--color-card-hover) / <alpha-value>)',
        ink: 'rgb(var(--color-text) / <alpha-value>)',
        muted: 'rgb(var(--color-text-muted) / <alpha-value>)',
        primary: 'rgb(var(--color-primary) / <alpha-value>)',
        live: 'rgb(var(--color-live) / <alpha-value>)',
        border: 'rgb(var(--color-border) / <alpha-value>)',
        midnight: {
          bg: '#0b0e14',
          card: '#151a24',
          border: '#263042',
          blue: '#3b82f6',
          electric: '#2563eb',
          lime: '#84cc16',
          limeDark: '#65a30d',
        },
        rating: {
          exceptional: '#84cc16',
          good: '#22c55e',
          average: '#f59e0b',
          poor: '#ef4444',
        },
      },
      fontFamily: {
        sans: ['Inter', 'IBM Plex Sans Arabic', 'system-ui', 'sans-serif'],
        arabic: ['IBM Plex Sans Arabic', 'Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        goalFlash: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(132, 204, 22, 0)', borderColor: 'rgb(var(--color-border))' },
          '25%, 65%': { boxShadow: '0 0 24px 4px rgba(132, 204, 22, 0.55)', borderColor: '#84cc16' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'goal-flash': 'goalFlash 2.2s ease-in-out 2',
        shimmer: 'shimmer 1.6s infinite linear',
      },
    },
  },
  plugins: [],
};

export default config;
