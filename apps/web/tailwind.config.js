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
          muted: '#F1F5F9', // Slate 100
          border: '#E2E8F0', // Slate 200 - Dividers & Borders
          borderHover: '#CBD5E1', // Slate 300
        },
        status: {
          success: '#16A34A',
          'success-bg': '#DCFCE7',
          'success-border': '#86EFAC',
          'success-text': '#15803D',
          warning: '#D97706',
          'warning-bg': '#FEF3C7',
          'warning-border': '#FCD34D',
          'warning-text': '#B45309',
          danger: '#DC2626',
          'danger-bg': '#FEE2E2',
          'danger-border': '#FCA5A5',
          'danger-text': '#B91C1C',
          info: '#0284C7',
          'info-bg': '#E0F2FE',
          'info-border': '#7DD3FC',
          'info-text': '#0369A1',
          neutral: '#4B5563',
          'neutral-bg': '#F3F4F6',
          'neutral-border': '#D1D5DB',
          'neutral-text': '#374151',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        card: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'card-hover': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        modal: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
      },
    },
  },
  plugins: [],
};
