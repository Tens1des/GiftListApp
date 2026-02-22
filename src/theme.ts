/**
 * Яркая подарочная палитра — не «корпоративный» синий, а живой и запоминающийся UI.
 */
export const theme = {
  colors: {
    // Основные акценты
    coral: '#E07C54',
    teal: '#0D9488',
    amber: '#F59E0B',
    violet: '#8B5CF6',
    mint: '#2DD4BF',
    rose: '#F43F5E',
    // Фоны
    bg: '#FFFBF5',
    bgCard: '#FFFFFF',
    bgCardAlt: '#FFF7ED',
    bgCardMint: '#CCFBF1',
    bgCardViolet: '#EDE9FE',
    bgCardAmber: '#FEF3C7',
    bgCardRose: '#FFE4E6',
    // Текст
    text: '#1C1917',
    textMuted: '#78716C',
    textInverse: '#FFFFFF',
    // Семантика
    success: '#059669',
    danger: '#DC2626',
    warning: '#D97706',
  },
  spacing: {
    xs: 6,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radius: {
    sm: 10,
    md: 16,
    lg: 24,
    full: 9999,
  },
  // Цветные полоски для карточек списков (ротация)
  cardAccents: ['#E07C54', '#0D9488', '#F59E0B', '#8B5CF6', '#2DD4BF', '#F43F5E'] as const,
} as const;

export type Theme = typeof theme;
