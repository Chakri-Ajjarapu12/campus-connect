/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0F172A', // Slate 900 - Headings & High Contrast
          royal: '#1E40AF', // Blue 800 - Primary Brand
          blue: '#2563EB', // Blue 600 - Primary Action Button
          sky: '#38BDF8', // Sky 400 - Badges & Accents
          ice: '#F0F7FF', // Blue 50 - Card Highlight Surfaces
        },
        surface: {
          pure: '#FFFFFF',
          off: '#F8FAFC', // Slate 50 - App Background
          card: '#FFFFFF',
          border: '#E2E8F0', // Slate 200 - Dividers & Borders
        },
        status: {
          success: '#16A34A',
          warning: '#D97706',
          danger: '#DC2626',
          info: '#0284C7',
          neutral: '#4B5563',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
