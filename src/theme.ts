/**
 * Genç Birlik tasarım token'ları — gencbirlik.org.tr ile uyumlu.
 */
export const colors = {
  navy: '#1D2B64',
  navyDark: '#141E47',
  navyTint: 'rgba(29, 43, 100, 0.08)',
  gold: '#FFC107',
  goldTint: 'rgba(255, 193, 7, 0.15)',
  background: '#F3F4F6',
  surface: '#FFFFFF',
  text: '#212529',
  textMuted: 'rgba(33, 37, 41, 0.65)',
  textOnNavy: '#FFFFFF',
  textOnNavyMuted: 'rgba(255, 255, 255, 0.7)',
  border: '#E5E7EB',
  danger: '#C62828',
  dangerTint: '#FDECEA',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 6,
  md: 10,
  lg: 14,
  pill: 999,
};

export const shadow = {
  card: {
    elevation: 2,
    shadowColor: '#1D2B64',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
};

export const typography = {
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800' as const,
    color: colors.navy,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: colors.navy,
    lineHeight: 21,
  },
  date: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: '#A87600', // sitedeki altın sarısının beyaz zeminde okunabilir koyu tonu
    letterSpacing: 0.3,
  },
  body: {
    fontSize: 15,
    color: colors.text,
    lineHeight: 24,
  },
};

export const WEBSITE_URL = 'https://gencbirlik.org.tr';
