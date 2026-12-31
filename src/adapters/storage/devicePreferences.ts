import type { DevicePreferencesInterface, ThemePreference } from '@/core/domain/device/interface';

const KEY = 'mes-recettes:theme';

const isTheme = (value: string | null): value is ThemePreference =>
  value === 'light' || value === 'dark' || value === 'auto';

export const browserDevicePreferences = (
  storage: Pick<Storage, 'getItem' | 'setItem'>,
): DevicePreferencesInterface => ({
  theme: () => {
    try {
      const value = storage.getItem(KEY);
      return isTheme(value) ? value : 'auto';
    } catch {
      return 'auto';
    }
  },
  setTheme: (theme) => {
    try {
      storage.setItem(KEY, theme);
    } catch {
      // Sans stockage, le choix vaut pour cette visite.
    }
  },
});
