import type { InstallDeviceInterface, InstallPlatform, InstallPrompt } from '@/core/domain/install/interface';

declare global {
  interface BeforeInstallPromptEvent extends Event {
    prompt(): Promise<unknown>;
    readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
  }
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }
  interface Navigator {
    readonly standalone?: boolean;
  }
}

export class BrowserInstallDevice implements InstallDeviceInterface {
  installed(): boolean {
    return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  }

  platform(): InstallPlatform {
    if (!navigator.vendor.startsWith('Apple')) {
      return 'other';
    }
    return navigator.maxTouchPoints > 1 ? 'ios' : 'macSafari';
  }

  onPrompt(listener: (prompt: InstallPrompt) => void): void {
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      listener(async () => {
        try {
          await event.prompt();
          return (await event.userChoice).outcome;
        } catch {
          return 'dismissed';
        }
      });
    });
  }

  onInstalled(listener: () => void): void {
    window.addEventListener('appinstalled', listener);
  }
}
