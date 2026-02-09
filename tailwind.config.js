/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/renderer/**/*.{js,jsx,ts,tsx,html}',
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#0a0a0a',
        'bg-secondary': '#171717',
        'bg-tertiary': '#262626',
        'accent-cyan': '#06b6d4',
        'accent-green': '#10b981',
        'accent-purple': '#a855f7',
        'accent-red': '#ef4444',
        'accent-yellow': '#f59e0b',
        'text-primary': '#fafafa',
        'text-secondary': '#a3a3a3',
        'text-muted': '#525252',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['Fira Code', 'Consolas', 'Monaco', 'monospace'],
      },
      transitionDuration: {
        'fast': '150ms',
      },
    },
  },
  plugins: [],
};
