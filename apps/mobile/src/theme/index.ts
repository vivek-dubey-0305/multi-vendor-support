import { useColorScheme } from 'react-native';
import { darkColors, lightColors, ThemeColors } from './colors';
import { ms } from './responsive';

export { darkColors, lightColors } from './colors';
export type { ThemeColors } from './colors';
export * from './responsive';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

export const typography = {
  h1: { fontSize: ms(26), fontWeight: '700' as const, letterSpacing: -0.5 },
  h2: { fontSize: ms(21), fontWeight: '700' as const, letterSpacing: -0.3 },
  h3: { fontSize: ms(17), fontWeight: '600' as const },
  body: { fontSize: ms(14), fontWeight: '400' as const },
  bodyMedium: { fontSize: ms(14), fontWeight: '500' as const },
  caption: { fontSize: ms(12), fontWeight: '400' as const },
  small: { fontSize: ms(11), fontWeight: '600' as const },
};

export function useAppTheme(): { colors: ThemeColors; isDark: boolean } {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  return {
    colors: isDark ? darkColors : lightColors,
    isDark,
  };
}
