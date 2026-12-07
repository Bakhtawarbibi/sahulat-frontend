/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Figtree', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Emerald Green family (kept under the old "lagoon" name so every page picks it up)
        lagoon: { 50: '#F0FBF5', 100: '#DDF4E7', 200: '#B9E6CE', 300: '#8CCFAE', 400: '#5E8F7C', 500: '#476F5F', 600: '#2F6B54', 700: '#0A6B4B', 800: '#065F46', 900: '#04372B' },
        jade: { 50: '#E8FBF1', 100: '#CFF5E1', 400: '#34D399', 500: '#10B981', 600: '#047857' },
        // Orange accent (kept under the old "marigold" name)
        marigold: { 50: '#FFF4EA', 100: '#FFE3C8', 300: '#FDBA74', 400: '#FB923C', 500: '#F97316', 600: '#C2410C' },
        paper: '#F6FBF8',
      },
      boxShadow: {
        lift: '0 1px 2px rgba(4,55,43,.05), 0 10px 28px -10px rgba(6,95,70,.22)',
        float: '0 30px 70px -24px rgba(4,55,43,.5)',
        glow: '0 10px 30px -8px rgba(16,185,129,.55)',
        glowOrange: '0 10px 30px -8px rgba(249,115,22,.55)',
      },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        pulseRing: { '0%': { transform: 'scale(.8)', opacity: '.7' }, '100%': { transform: 'scale(2.2)', opacity: '0' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-12px)' } },
        blob: { '0%,100%': { transform: 'translate(0,0) scale(1)' }, '33%': { transform: 'translate(30px,-24px) scale(1.08)' }, '66%': { transform: 'translate(-24px,18px) scale(.94)' } },
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(16px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        gradientShift: { '0%,100%': { backgroundPosition: '0% 50%' }, '50%': { backgroundPosition: '100% 50%' } },
        sheen: { '0%': { transform: 'translateX(-120%) skewX(-20deg)' }, '100%': { transform: 'translateX(220%) skewX(-20deg)' } },
      },
      animation: {
        shimmer: 'shimmer 1.6s infinite',
        pulseRing: 'pulseRing 1.8s ease-out infinite',
        float: 'float 6s ease-in-out infinite',
        floatSlow: 'float 9s ease-in-out infinite',
        blob: 'blob 14s ease-in-out infinite',
        fadeUp: 'fadeUp .6s ease-out both',
        gradientShift: 'gradientShift 6s ease infinite',
      },
    },
  },
  plugins: [],
};
