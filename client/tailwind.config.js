/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        saffron: {
          50: '#fff7f2',
          100: '#fde8dc',
          500: '#d95f45',
          600: '#c84f38',
          700: '#9f3d2d',
        },
        indiaGreen: {
          600: '#28766f',
          700: '#1f625c',
        },
      },
    },
  },
  plugins: [],
};
