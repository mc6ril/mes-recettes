import type { Result } from '@/core/shared/errors';

export type ThemePreference = 'auto' | 'light' | 'dark';

/** Réglages propres à l'appareil. */
export interface DevicePreferencesInterface {
  theme(): ThemePreference;
  setTheme(theme: ThemePreference): void;
}

/** Appareil pendant qu'on cuisine : écran allumé, signal de fin de minuteur. */
export interface CookingDeviceInterface {
  /** Garde l'écran allumé jusqu'à l'appel de la fonction renvoyée. */
  keepAwake(): () => void;
  ring(): void;
}

export interface TextFileReaderInterface {
  read(file: Blob): Promise<Result<string>>;
}

export interface FileDownloadInterface {
  save(file: { name: string; content: string }): void;
}

/** Partage d'un lien : feuille de partage du téléphone, sinon presse-papiers. */
export interface LinkSharerInterface {
  share(link: { title: string; url: string }): Promise<'shared' | 'copied' | 'cancelled'>;
}
