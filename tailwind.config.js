/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'hacker-dark': '#0a0e27',
        'hacker-darker': '#050810',
        'hacker-green': '#00ff41',
        'hacker-cyan': '#00d9ff',
        'hacker-purple': '#b300ff',
        'hacker-red': '#ff0055',
      },
      fontFamily: {
        'mono': ['Courier New', 'monospace'],
      },
    },
  },
  plugins: [],
}
