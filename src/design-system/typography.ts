/**
 * GitaSaarthi Core Design System - Typography
 * Multilingual font stacks & scale for Sanskrit, Telugu, Hindi, and English
 */

export const FONT_FAMILIES = {
  english: 'Inter, system-ui, -apple-system, sans-serif',
  sanskrit: '"Noto Serif Devanagari", serif',
  telugu: '"Noto Sans Telugu", sans-serif',
  hindi: '"Noto Sans Devanagari", sans-serif',
} as const;

export const TYPOGRAPHY_SCALE = {
  display: {
    fontSize: '1.75rem', // 28px
    lineHeight: '2.25rem',
    fontWeight: '800',
  },
  h1: {
    fontSize: '1.5rem', // 24px
    lineHeight: '2rem',
    fontWeight: '700',
  },
  h2: {
    fontSize: '1.25rem', // 20px
    lineHeight: '1.75rem',
    fontWeight: '700',
  },
  h3: {
    fontSize: '1.125rem', // 18px
    lineHeight: '1.5rem',
    fontWeight: '600',
  },
  shloka: {
    fontSize: '1.125rem', // 18px
    lineHeight: '2rem',
    fontWeight: '600',
  },
  body: {
    fontSize: '0.875rem', // 14px
    lineHeight: '1.375rem',
    fontWeight: '400',
  },
  bodySmall: {
    fontSize: '0.75rem', // 12px
    lineHeight: '1.125rem',
    fontWeight: '400',
  },
  caption: {
    fontSize: '0.6875rem', // 11px
    lineHeight: '1rem',
    fontWeight: '500',
  },
} as const;
