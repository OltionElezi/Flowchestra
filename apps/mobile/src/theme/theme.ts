/**
 * Native design tokens — the literal values from the Flowchestra design system
 * (tokens/*.css), since React Native can't read CSS custom properties. Keep these in
 * sync with the web tokens so the native screens stay on-brand.
 */
export const colors = {
  brand: '#4a32d6',
  brandSoft: '#efeafe',
  // Warm "concrete" neutral scale.
  concrete0: '#ffffff',
  concrete50: '#f7f6f3',
  concrete100: '#eeece6',
  concrete200: '#ddd9d0',
  concrete300: '#c3bdb1',
  concrete400: '#9d978a',
  concrete500: '#797367',
  concrete700: '#403c33',
  concrete900: '#1a1814',
  // Surfaces / text / borders.
  canvas: '#f7f6f3',
  card: '#ffffff',
  sunken: '#eeece6',
  textStrong: '#1a1814',
  textBody: '#403c33',
  textMuted: '#797367',
  textFaint: '#9d978a',
  textInverse: '#f7f6f3',
  border: '#ddd9d0',
  borderStrong: '#c3bdb1',
  // Fixed operational status vocabulary.
  available: '#1e9e57',
  reserved: '#2d6fe0',
  pending: '#f2b807',
  setup: '#f26a1b',
  conflict: '#e0392b',
} as const;

/** Per-tenant accent (the four hall colors), keyed by tenant slug. Falls back to brand. */
export const TENANT_ACCENTS: Record<string, string> = {
  pyramid: '#2d6fe0',
  amphitheatre: '#1e9e57',
  opera: '#f26a1b',
};
export const accentFor = (slug?: string | null): string =>
  (slug && TENANT_ACCENTS[slug]) || colors.brand;

export const radii = { xs: 3, sm: 5, md: 8, lg: 12, xl: 16, pill: 999 } as const;
export const space = (n: number): number => n * 4;

export const fonts = {
  // Custom fonts require expo-font + the TTFs; until then the system font is used and
  // these names are documentation of intent (and a single place to wire fonts later).
  display: undefined as string | undefined, // 'Space Grotesk'
  body: undefined as string | undefined, // 'IBM Plex Sans'
  mono: undefined as string | undefined, // 'IBM Plex Mono'
} as const;

/** Status color for a notification/conversation kind (mirrors the web NotificationBell). */
export function kindColor(kind: string): string {
  switch (kind) {
    case 'conflict': return colors.conflict;
    case 'reserved': return colors.reserved;
    case 'workflow': return colors.pending;
    case 'message': return colors.brand;
    default: return colors.textMuted;
  }
}
