/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        space: {
          950: '#020308',
          900: '#05070f',
          850: '#0a0e1a',
          800: '#111827',
        },
        cosmos: {
          ivory: '#f5f2eb',
          silver: '#cbd5e1',
          amber: '#e8c499',
          ice: '#8cd3f5',
          dusk: '#7c6cf0',
          dust: '#b894a8',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
