/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          dark: '#030712',       // Pure dark
          navy: '#0b1329',       // Deep navy background
          card: 'rgba(13, 25, 47, 0.7)', // Translucent glassmorphism
          blue: '#00f2fe',       // Neon blue cyan
          green: '#10b981',      // Emerald green
          neonGreen: '#39ff14',  // Pure neon green
          purple: '#8b5cf6',     // Accent purple
          border: 'rgba(0, 242, 254, 0.15)', // Neon blue thin border
          text: '#94a3b8'        // Slate gray text
        }
      },
      boxShadow: {
        'neon-blue': '0 0 15px rgba(0, 242, 254, 0.45)',
        'neon-green': '0 0 15px rgba(57, 255, 20, 0.45)',
        'neon-purple': '0 0 15px rgba(139, 92, 246, 0.4)'
      }
    },
  },
  plugins: [],
}
