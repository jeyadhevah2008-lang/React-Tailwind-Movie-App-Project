/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        poppins: ['Poppins', 'sans-serif'],
      },
      colors: {
        cinema: {
          bg: '#090b10',
          surface: '#111520',
          card: '#161b29',
          accent: '#f59e0b',
          accentHover: '#d97706',
        },
      },
      boxShadow: {
        glow: '0 0 30px -8px rgba(245, 158, 11, 0.35)',
      },
    },
  },
  plugins: [],
};
