/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        nibi: {
          black: '#000000',
          white: '#FFFFFF',
          grey: '#F8F9FA',
          cyan: '#00E5FF',
          'cyan-dim': '#00B8D4',
        },
      },
      fontFamily: {
        bengali: ['"Hind Siliguri"', '"Noto Sans Bengali"', 'sans-serif'],
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(100%)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'pulse-cyan': {
          '0%,100%': { boxShadow: '0 0 0 0 rgba(0,229,255,0.5)' },
          '50%': { boxShadow: '0 0 0 8px rgba(0,229,255,0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.5s ease-out both',
        'scale-in': 'scale-in 0.25s ease-out both',
        'slide-up': 'slide-up 0.35s cubic-bezier(0.16,1,0.3,1) both',
        marquee: 'marquee 25s linear infinite',
        'pulse-cyan': 'pulse-cyan 2s infinite',
      },
    },
  },
  plugins: [],
};
