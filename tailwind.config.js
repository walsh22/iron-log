/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0f1117',
        surface: '#181a24',
        surface2: '#1e2030',
        border: '#2a2d3e',
        txt: '#e4e6f0',
        muted: '#6b7194',
        accent: '#6c5ce7',
        accent2: '#a29bfe',
        success: '#00b894',
        warning: '#fdcb6e',
        danger: '#e17055',
        info: '#74b9ff',
      },
    },
  },
  plugins: [],
};
