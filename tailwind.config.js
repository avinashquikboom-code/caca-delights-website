const colors = require('./src/theme/colors').default || require('./src/theme/colors').colors;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        chocolate: colors.chocolate,
        coffee: colors.coffee,
        cream: colors.cream,
        gold: colors.gold,
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 14px 40px rgba(50, 23, 8, 0.12)',
        gold: '0 10px 28px rgba(217, 164, 65, 0.28)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
    },
  },
  plugins: [],
};
