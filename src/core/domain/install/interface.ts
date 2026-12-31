export type InstallPlatform = 'ios' | 'macSafari' | 'other';

export type InstallPrompt = () => Promise<'accepted' | 'dismissed'>;

export type InstallState = 'installed' | 'ready' | 'iosSteps' | 'macSafariSteps' | 'browserSteps';

export interface InstallDeviceInterface {
  installed(): boolean;
  platform(): InstallPlatform;
  onPrompt(listener: (prompt: InstallPrompt) => void): void;
  onInstalled(listener: () => void): void;
}

export interface AppInstallInterface {
  subscribe(listener: () => void): () => void;
  getSnapshot(): InstallState;
  install(): Promise<void>;
}
