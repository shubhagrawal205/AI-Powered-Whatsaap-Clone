/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        whatsapp: {
          green: '#25D366',
          'dark-green': '#128C7E',
          'light-green': '#DCF8C6',
          blue: '#34B7F1',
          'teal-green': '#075E54',
        },
        chat: {
          'bg-light': '#E5DDD5',
          'bg-dark': '#0B141A',
          'sidebar-light': '#FFFFFF',
          'sidebar-dark': '#111B21',
          'header-light': '#F0F2F5',
          'header-dark': '#202C33',
          'input-light': '#FFFFFF',
          'input-dark': '#2A3942',
          'message-out-light': '#DCF8C6',
          'message-out-dark': '#005C4B',
          'message-in-light': '#FFFFFF',
          'message-in-dark': '#202C33',
          'hover-light': '#F5F6F6',
          'hover-dark': '#2A3942',
        },
      },
      fontFamily: {
        sans: ['Segoe UI', 'Helvetica Neue', 'Helvetica', 'Lucida Grande', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
