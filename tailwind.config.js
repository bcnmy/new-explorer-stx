/** @type {import('tailwindcss').Config} */
// IMPORTANT: DO NOT USE SHADOWS IN THIS PROJECT.
// THE USER HAS EXPLICITLY REQUESTED A FLAT DESIGN WITH NO SHADOWS.
// ANY FUTURE CHANGES MUST ADHERE TO THIS RULE.

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    // shadow removed globally
    boxShadow: {
      none: 'none',
      DEFAULT: 'none',
    },
    extend: {
      colors: {
        primary: {
          DEFAULT: '#ff4e17',
          hover: '#e63d0a',
          light: '#fff0eb',
        },
        secondary: {
          DEFAULT: '#1c1c1c',
        },
        // Overriding gray to be slightly cooler and never pure black
        gray: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A', // Slate-900 is dark blue-ish, not pure black
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        // Tweak sizes to be slightly smaller/more refined
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        // Cap larger sizes or just don't use them
      }
    },
  },
  plugins: [],
}
