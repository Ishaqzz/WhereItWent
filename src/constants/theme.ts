// Design tokens. Dark mode is designed first (spec section 8);
// light mode mirrors it with a light palette.

export interface Palette {
  background: string;
  backgroundAlt: string;
  surface: string;
  text: string;
  textSecondary: string;
  accent: string;
  accentText: string;
  danger: string;
  income: string;
  glassTint: 'dark' | 'light';
  glassBorder: string;
  blobA: string;
  blobB: string;
}

export const darkPalette: Palette = {
  background: '#0A0F1E',
  backgroundAlt: '#0D1428',
  surface: '#151C31',
  text: '#F2F5FF',
  textSecondary: '#9AA3BC',
  accent: '#6EF3C6',
  accentText: '#06281D',
  danger: '#FF6B6B',
  income: '#6EF3C6',
  glassTint: 'dark',
  glassBorder: 'rgba(255,255,255,0.14)',
  blobA: 'rgba(110,243,198,0.20)',
  blobB: 'rgba(96,124,255,0.22)',
};

export const lightPalette: Palette = {
  background: '#EEF1F8',
  backgroundAlt: '#E4E9F5',
  surface: '#FFFFFF',
  text: '#0A0F1E',
  textSecondary: '#5A6478',
  accent: '#0CB98B',
  accentText: '#FFFFFF',
  danger: '#D64545',
  income: '#0CB98B',
  glassTint: 'light',
  glassBorder: 'rgba(10,15,30,0.10)',
  blobA: 'rgba(12,185,139,0.16)',
  blobB: 'rgba(96,124,255,0.16)',
};

export const radius = {
  card: 28,
  sheet: 32,
  pill: 999,
} as const;