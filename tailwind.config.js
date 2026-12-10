/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bcet: {
          navy: '#142B4A',
          blue: '#2457A7',
          cyan: '#21B8C7',
          bg: '#F5F7FB',
          text: '#1E293B',
          muted: '#64748B',
          card: '#FFFFFF',
          border: '#E2E8F0',
          hover: '#0E1F35',
          accentLight: '#E6F8FA',
          blueLight: '#EBF1FC'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
