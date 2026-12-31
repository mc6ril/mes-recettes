import type { DevicePreferencesInterface, ThemePreference } from '@/core/domain/device/interface';

const KEY = 'mes-recettes:theme';

const isTheme = (value: string | null): value is ThemePreference =>
  value === 'light' || value === 'dark' || value === 'auto';

export class BrowserDevicePreferences implements DevicePreferencesInterface {
  readonly #storage: Pick<Storage, 'getItem' | 'setItem'>;

  constructor(storage: Pick<Storage, 'getItem' | 'setItem'>) {
    this.#storage = storage;
  }

  theme(): ThemePreference {
    try {
      const value = this.#storage.getItem(KEY);
      return isTheme(value) ? value : 'auto';
    } catch {
      return 'auto';
    }
  }

  setTheme(theme: ThemePreference): void {
    try {
      this.#storage.setItem(KEY, theme);
    } catch {
      // Sans stockage, le choix vaut pour cette visite.
    }
  }
}
