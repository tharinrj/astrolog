// src/theme/useTheme.ts
// Convenience hook — returns the current color tokens based on active mode
import {useMemo} from 'react';
import {useAppSelector} from '../app/hooks';
import {selectThemeMode} from './themeSlice';
import {
  lightColors,
  darkColors,
  spacing,
  radii,
  typography,
  MIN_TOUCH_TARGET,
  type ColorTokens,
} from './tokens';

export interface Theme {
  colors: ColorTokens;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  minTouchTarget: number;
  isDark: boolean;
}

export function useTheme(): Theme {
  const mode = useAppSelector(selectThemeMode);
  return useMemo(
    () => ({
      colors: mode === 'dark' ? darkColors : lightColors,
      spacing,
      radii,
      typography,
      minTouchTarget: MIN_TOUCH_TARGET,
      isDark: mode === 'dark',
    }),
    [mode],
  );
}
