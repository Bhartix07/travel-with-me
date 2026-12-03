/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        saffron: {
          50: '#fff8ed',
          100: '#ffefd4',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
        },
        indiaGreen: {
          600: '#15803d',
          700: '#166534',
        },
      },
    },
  },
  plugins: [],
};
