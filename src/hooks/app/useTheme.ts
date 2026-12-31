import { useCallback, useLayoutEffect, useState } from 'react';
import type { ThemePreference } from '@/core/domain/device/interface';
import { useContainer } from './useContainer';

const SCHEMES: Record<ThemePreference, string> = { auto: 'light dark', light: 'light', dark: 'dark' };

const applyTheme = (theme: ThemePreference) => {
  document.documentElement.style.colorScheme = SCHEMES[theme];
};

export const useApplyTheme = () => {
  const { preferences } = useContainer();
  useLayoutEffect(() => applyTheme(preferences.theme()), [preferences]);
};

export const useTheme = () => {
  const { preferences } = useContainer();
  const [theme, setTheme] = useState(() => preferences.theme());
  const change = useCallback(
    (next: ThemePreference) => {
      preferences.setTheme(next);
      applyTheme(next);
      setTheme(next);
    },
    [preferences],
  );
  return { theme, setTheme: change };
};
