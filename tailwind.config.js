/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        legacy: {
          gold: '#d4a574',
          dark: '#1d1d1f',
          muted: '#86868b',
          cream: '#f5f0e8',
          warm: '#fbf8f5',
          surface: '#faf9f7',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
