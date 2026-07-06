/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#1A1A1A',
        secondary: '#666666',
        tertiary: '#999999',
        surface: '#F5F5F5',
      },
    },
  },
  plugins: [],
};
