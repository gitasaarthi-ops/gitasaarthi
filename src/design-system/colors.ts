/**
 * GitaSaarthi Core Design System - Color Palette
 * Brand Identity: Emerald, Gold, Ivory, Charcoal, Sage
 */

export const BRAND_COLORS = {
  // Primary Spiritual Identity
  emerald: {
    DEFAULT: '#075B42',
    light: '#0D7A5A',
    dark: '#043B2B',
    surface: '#EBF4F0',
  },
  // Sacred Radiance
  gold: {
    DEFAULT: '#D6A84B',
    light: '#E8C57A',
    dark: '#A67B27',
    surface: '#FDF8ED',
  },
  // Devotional Canvas & Cards
  ivory: {
    DEFAULT: '#FAF6EC',
    surface: '#FFFFFF',
    border: '#E8E1D3',
    card: '#F6F1E3',
  },
  // Scripture Typography & High Contrast
  charcoal: {
    DEFAULT: '#25372F',
    muted: '#4A5B53',
    subtle: '#788A82',
    dark: '#16221D',
  },
  // Tranquility & Secondary Surfaces
  sage: {
    DEFAULT: '#E9EFE8',
    light: '#F4F7F3',
    dark: '#CBD7CA',
    surface: '#DDE6DC',
  },
} as const;

export const SEMANTIC_COLORS = {
  canvas: BRAND_COLORS.ivory.DEFAULT,
  surface: BRAND_COLORS.ivory.surface,
  card: BRAND_COLORS.ivory.card,
  border: BRAND_COLORS.ivory.border,
  primary: BRAND_COLORS.emerald.DEFAULT,
  primaryText: BRAND_COLORS.ivory.DEFAULT,
  accentGold: BRAND_COLORS.gold.DEFAULT,
  textHeading: BRAND_COLORS.charcoal.DEFAULT,
  textBody: BRAND_COLORS.charcoal.muted,
  textMuted: BRAND_COLORS.charcoal.subtle,
  pillBg: BRAND_COLORS.sage.DEFAULT,
} as const;
