import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        pacs: {
          bg: '#080d16',
          surface: '#0f1724',
          elevated: '#152033',
          border: '#1e2d42',
          accent: '#22d3ee',
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
