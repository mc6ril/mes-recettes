export type InstallPlatform = 'ios' | 'macSafari' | 'other';

export type InstallPrompt = () => Promise<'accepted' | 'dismissed'>;

export type InstallState = 'installed' | 'ready' | 'iosSteps' | 'macSafariSteps' | 'browserSteps';

export interface InstallDeviceInterface {
  installed(): boolean;
  platform(): InstallPlatform;
  onPrompt(listener: (prompt: InstallPrompt) => void): void;
  onInstalled(listener: () => void): void;
}

/** Nouvelle version de l'app installée en arrière-plan, appliquée quand l'utilisateur recharge. */
export interface AppUpdateInterface {
  subscribe(listener: () => void): () => void;
  getSnapshot(): boolean;
  apply(): void;
}

export interface AppInstallInterface {
  subscribe(listener: () => void): () => void;
  getSnapshot(): InstallState;
  install(): Promise<void>;
}
