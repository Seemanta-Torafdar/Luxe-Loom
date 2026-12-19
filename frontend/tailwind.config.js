import animate from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '1.25rem',
        lg: '2rem',
      },
      screens: {
        xs: '475px',
        '2xl': '1380px',
      },
    },
    extend: {
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
      colors: {
        emeraldBrand: {
          DEFAULT: '#0F5C45',
          50: '#EEF6F3',
          100: '#D4EAE2',
          200: '#AAD5C6',
          300: '#76B9A3',
          400: '#42977C',
          500: '#0F5C45',
          600: '#0D4F3B',
          700: '#183D35',
          800: '#13302A',
          900: '#0D221D',
        },
        forest: '#183D35',
        tangerine: {
          DEFAULT: '#F28C28',
          50: '#FEF5EC',
          100: '#FDE7CF',
          500: '#F28C28',
          600: '#DC7715',
          700: '#B85F0E',
        },
        ivory: '#F7F5EF',
        charcoal: '#242A27',
        softGray: '#F3F4F2',
        borderGray: '#E5E7EB',
        border: '#E5E7EB',
        input: '#E5E7EB',
        ring: '#0F5C45',
        background: '#FFFFFF',
        foreground: '#242A27',
        primary: {
          DEFAULT: '#0F5C45',
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: '#F7F5EF',
          foreground: '#183D35',
        },
        accent: {
          DEFAULT: '#F28C28',
          foreground: '#FFFFFF',
        },
        muted: {
          DEFAULT: '#F3F4F2',
          foreground: '#5A635E',
        },
        card: {
          DEFAULT: '#FFFFFF',
          foreground: '#242A27',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(24, 61, 53, 0.08)',
        elevated: '0 16px 40px -12px rgba(24, 61, 53, 0.14)',
        card: '0 2px 12px -2px rgba(36, 42, 39, 0.06)',
      },
    },
  },
  plugins: [animate],
};
