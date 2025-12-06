module.exports = {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Fira Code', 'Consolas', 'Monaco', 'monospace'],
      },
      colors: {
        primary: {
          500: '#3b82f6',
          600: '#2563eb',
        },
        danger: {
          500: '#ef4444',
          600: '#dc2626',
        },
        background: '#0f172a',
        text: '#f8fafc',
      },
    },
  },
  plugins: [],
}
