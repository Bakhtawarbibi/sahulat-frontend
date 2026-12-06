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
        lagoon: { 50: '#EDF6F6', 100: '#D4EAEA', 200: '#A9D4D5', 300: '#78B9BC', 400: '#3F979C', 500: '#1F7A80', 600: '#17636A', 700: '#134F55', 800: '#0E3C42', 900: '#08282D' },
        jade: { 50: '#E8FAF5', 100: '#C9F2E8', 400: '#2FC4A5', 500: '#12A58A', 600: '#0C8672' },
        marigold: { 50: '#FFF8E6', 100: '#FFEDBD', 300: '#FFD06B', 400: '#FFC145', 500: '#FFB020', 600: '#E39400' },
        paper: '#F2F6F5',
      },
      boxShadow: {
        lift: '0 1px 2px rgba(8,40,45,.06), 0 8px 24px -8px rgba(8,40,45,.18)',
        float: '0 24px 60px -20px rgba(8,40,45,.45)',
      },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        pulseRing: { '0%': { transform: 'scale(.8)', opacity: '.7' }, '100%': { transform: 'scale(2.2)', opacity: '0' } },
      },
      animation: { shimmer: 'shimmer 1.6s infinite', pulseRing: 'pulseRing 1.8s ease-out infinite' },
    },
  },
  plugins: [],
};
