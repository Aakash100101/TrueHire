/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#070b14',
          900: '#0c1322',
          850: '#101a2e',
          800: '#14223d',
          700: '#1c2e52',
          600: '#273f70',
        },
        electric: {
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          cyan: '#06b6d4',
          blue: '#2563eb',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-sm': '0 0 15px -3px rgba(14, 165, 233, 0.25)',
        'glow-md': '0 0 25px -5px rgba(14, 165, 233, 0.35)',
        'glow-lg': '0 0 40px -8px rgba(14, 165, 233, 0.45)',
      },
    },
  },
  plugins: [],
}
