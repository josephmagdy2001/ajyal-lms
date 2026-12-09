/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          950: '#022c22',
        },
        ajyal: {
          green: '#1b7f4b',
          darkgreen: '#135e37',
          emerald: '#10b981',
          orange: '#f08a1c',
          gold: '#f59e0b',
          blue: '#2563eb',
          ink: '#0f172a',
          surface: '#f8fafc',
        }
      },
      fontFamily: {
        readex: ['"Readex Pro"', 'Alexandria', 'Cairo', 'sans-serif'],
        alexandria: ['Alexandria', '"Readex Pro"', 'Cairo', 'sans-serif'],
        cairo: ['Cairo', 'sans-serif'],
      },
      lineHeight: {
        'relaxed-ar': '1.8',
        'loose-ar': '2.0',
      },
      animation: {
        'marquee': 'marquee 25s linear infinite',
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 4s ease-in-out infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
