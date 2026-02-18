/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        obsidian: {
          900: '#080B14',
          800: '#0D1117',
          700: '#111827',
          600: '#1A2236',
          500: '#1F2C42',
          400: '#243350',
        },
        gold: {
          300: '#F5D98A',
          400: '#EFC94C',
          500: '#D4A017',
          600: '#B8860B',
        },
        emerald: {
          neon: '#00F5A0',
        },
        coral: {
          400: '#FF6B6B',
          500: '#EE4444',
        },
        slate: {
          light: '#A8B3CF',
          dim: '#6B7799',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'mesh-gradient': 'radial-gradient(at 40% 20%, hsla(228, 60%, 15%, 1) 0px, transparent 50%), radial-gradient(at 80% 0%, hsla(240, 50%, 8%, 1) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(215, 70%, 12%, 1) 0px, transparent 50%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'pulse-gold': 'pulseGold 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        slideInRight: { from: { opacity: 0, transform: 'translateX(20px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
        pulseGold: { '0%, 100%': { boxShadow: '0 0 0 0 rgba(212, 160, 23, 0)' }, '50%': { boxShadow: '0 0 20px 4px rgba(212, 160, 23, 0.3)' } },
      },
      boxShadow: {
        'gold': '0 0 20px rgba(212, 160, 23, 0.2)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.4)',
        'modal': '0 24px 64px rgba(0, 0, 0, 0.6)',
      },
    },
  },
  plugins: [],
}
