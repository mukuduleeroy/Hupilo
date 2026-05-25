/**
 * theme.ts
 * Hupilo design system — colors, typography, spacing, shadows
 */
import { Dimensions, Platform } from 'react-native';

const { width: W, height: H } = Dimensions.get('window');

// ── Base scale (designed at 390pt width) ──────────────────────────
export const scale = (n: number) => (W / 390) * n;
export const vs    = (n: number) => (H / 844) * n;
export const fs    = (n: number) => Math.round(scale(n));

// ── Color palette ──────────────────────────────────────────────────
export const Colors = {
  // Brand greens
  g1: '#1B4332',   // dark — primary buttons, headers
  g2: '#2D6A4F',   // mid
  g3: '#52B788',   // accent — icons, links
  g4: '#74C69D',   // light accent
  g5: '#B7E4C7',   // very light — logo bg

  // Semantic
  orange:   '#F4A261',
  amber:    '#FFD166',
  red:      '#E63946',
  redBg:    '#FFEBEE',
  blue:     '#1565C0',
  blueBg:   '#E3F2FD',
  purple:   '#7B2FBE',
  purpleBg: '#F3E5F5',

  // Neutrals
  bg:     '#F2F6F3',
  card:   '#FFFFFF',
  text:   '#1A1A1A',
  mid:    '#4A5568',
  light:  '#9CA3AF',
  border: '#E8ECEB',
  white:  '#FFFFFF',

  // Dark mode
  dark: {
    bg:     '#0B1E14',
    card:   '#122A1C',
    text:   '#E8F5EE',
    mid:    '#A7C4B1',
    light:  '#5A7A66',
    border: '#1E3D2A',
  },
} as const;

// ── Typography ────────────────────────────────────────────────────
export const Typography = {
  h1:      { fontSize: fs(28), fontWeight: '800' as const, color: Colors.text },
  h2:      { fontSize: fs(22), fontWeight: '700' as const, color: Colors.text },
  h3:      { fontSize: fs(18), fontWeight: '700' as const, color: Colors.text },
  h4:      { fontSize: fs(16), fontWeight: '600' as const, color: Colors.text },
  body:    { fontSize: fs(14), fontWeight: '400' as const, color: Colors.text },
  bodyMd:  { fontSize: fs(14), fontWeight: '500' as const, color: Colors.text },
  bodySm:  { fontSize: fs(13), fontWeight: '400' as const, color: Colors.mid  },
  caption: { fontSize: fs(11), fontWeight: '400' as const, color: Colors.light },
  label:   { fontSize: fs(12), fontWeight: '500' as const, color: Colors.mid  },
  btn:     { fontSize: fs(14), fontWeight: '700' as const },
  btnSm:   { fontSize: fs(12), fontWeight: '600' as const },
  mono:    { fontSize: fs(14), fontWeight: '400' as const },
} as const;

// ── Spacing ───────────────────────────────────────────────────────
export const Spacing = {
  xs:  scale(4),
  sm:  scale(8),
  md:  scale(12),
  lg:  scale(16),
  xl:  scale(20),
  xxl: scale(28),
  screen: scale(16),  // default horizontal screen padding
} as const;

// ── Border radius ─────────────────────────────────────────────────
export const Radius = {
  sm:   scale(8),
  md:   scale(12),
  lg:   scale(16),
  xl:   scale(20),
  xxl:  scale(28),
  full: scale(999),
} as const;

// ── Shadows ───────────────────────────────────────────────────────
export const Shadow = {
  sm: Platform.select({
    ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4  },
    android: { elevation: 1 },
    default: {},
  }),
  md: Platform.select({
    ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8  },
    android: { elevation: 3 },
    default: {},
  }),
  lg: Platform.select({
    ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 16 },
    android: { elevation: 6 },
    default: {},
  }),
  green: Platform.select({
    ios:     { shadowColor: Colors.g1, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 12 },
    android: { elevation: 6 },
    default: {},
  }),
} as const;

// ── Layout ────────────────────────────────────────────────────────
export const Layout = {
  screenWidth:  W,
  screenHeight: H,
  isSmall:      W < 360,
  isTablet:     W >= 600,
  headerHeight: scale(56),
  tabBarHeight: Platform.OS === 'ios' ? scale(83) : scale(60),
  fabSize:      scale(54),
  cardRadius:   Radius.lg,
  avatarSm:     scale(32),
  avatarMd:     scale(44),
  avatarLg:     scale(60),
} as const;

// ── Avatar colors pool ────────────────────────────────────────────
export const AVATAR_COLORS = [
  '#2D6A4F', '#7B2FBE', '#E63946', '#F4A261',
  '#1565C0', '#B7791F', '#C53030', '#276749',
  '#2B6CB0', '#0E9090', '#D97706', '#059669',
] as const;

export function pickAvatarColor(id: number): string {
  return AVATAR_COLORS[id % AVATAR_COLORS.length];
}
