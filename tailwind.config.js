/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        page: {
          dark: '#0b0e16',
          light: '#f8fafc',
        },
        panel: {
          dark: '#121622',
          darker: '#0d1019',
          light: '#ffffff',
          light2: '#f1f5f9',
        },
        border: {
          dark: 'rgba(255, 255, 255, 0.08)',
          darkSubtle: 'rgba(255, 255, 255, 0.04)',
          light: 'rgba(0, 0, 0, 0.08)',
          lightSubtle: 'rgba(0, 0, 0, 0.04)',
        },
        accent: {
          blue: '#3668c9',
          green: '#4eb88e',
          amber: '#d4aa57',
          red: '#dc7784',
          violet: '#7c72c9',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"IBM Plex Mono"', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      }
    },
  },
  plugins: [],
}
