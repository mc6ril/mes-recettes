import type {
  AppInstallInterface,
  InstallDeviceInterface,
  InstallPlatform,
  InstallPrompt,
  InstallState,
} from './interface';

const STEPS: Record<InstallPlatform, InstallState> = {
  ios: 'iosSteps',
  macSafari: 'macSafariSteps',
  other: 'browserSteps',
};

export class AppInstall implements AppInstallInterface {
  readonly #listeners = new Set<() => void>();
  readonly #steps: InstallState;
  #installed: boolean;
  #prompt: InstallPrompt | null = null;

  constructor(device: InstallDeviceInterface) {
    this.#installed = device.installed();
    this.#steps = STEPS[device.platform()];
    device.onPrompt((prompt) => {
      this.#prompt = prompt;
      this.#notify();
    });
    device.onInstalled(() => this.#markInstalled());
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  getSnapshot(): InstallState {
    if (this.#installed) {
      return 'installed';
    }
    return this.#prompt ? 'ready' : this.#steps;
  }

  async install(): Promise<void> {
    const prompt = this.#prompt;
    if (!prompt) {
      return;
    }
    this.#prompt = null;
    if ((await prompt()) === 'accepted') {
      this.#markInstalled();
    } else {
      this.#notify();
    }
  }

  #markInstalled() {
    this.#installed = true;
    this.#prompt = null;
    this.#notify();
  }

  #notify() {
    this.#listeners.forEach((listener) => listener());
  }
}
