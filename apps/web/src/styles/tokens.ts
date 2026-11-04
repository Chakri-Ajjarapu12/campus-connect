/**
 * CampusConnect Design Tokens
 * Master Reference: CAMPUSCONNECT_MASTER_SPEC.md (Section 5)
 */

export const colors = {
  brand: {
    navy: '#0F172A', // Slate 900 - Headings & High Contrast Text
    royal: '#1E40AF', // Blue 800 - Primary Brand
    blue: '#2563EB', // Blue 600 - Primary Interactive / Action Button
    sky: '#38BDF8', // Sky 400 - Accents & Highlights
    ice: '#F0F7FF', // Blue 50 - Card Highlight Surfaces
  },
  surface: {
    pure: '#FFFFFF', // Card surfaces & white inputs
    off: '#F8FAFC', // Slate 50 - App Background
    card: '#FFFFFF', // Clean card container
    muted: '#F1F5F9', // Slate 100 - Secondary surface
    border: '#E2E8F0', // Slate 200 - Dividers & Borders
    borderHover: '#CBD5E1', // Slate 300 - Border on hover
  },
  text: {
    primary: '#0F172A', // Slate 900
    secondary: '#334155', // Slate 700
    muted: '#64748B', // Slate 500
    subtle: '#94A3B8', // Slate 400
    inverse: '#FFFFFF',
  },
  status: {
    success: {
      text: '#15803D',
      bg: '#DCFCE7',
      border: '#86EFAC',
      solid: '#16A34A',
    },
    warning: {
      text: '#B45309',
      bg: '#FEF3C7',
      border: '#FCD34D',
      solid: '#D97706',
    },
    danger: {
      text: '#B91C1C',
      bg: '#FEE2E2',
      border: '#FCA5A5',
      solid: '#DC2626',
    },
    info: {
      text: '#0369A1',
      bg: '#E0F2FE',
      border: '#7DD3FC',
      solid: '#0284C7',
    },
    neutral: {
      text: '#374151',
      bg: '#F3F4F6',
      border: '#D1D5DB',
      solid: '#4B5563',
    },
  },
} as const;

export const shadows = {
  subtle: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  card: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
  cardHover: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  modal: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
} as const;

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;
