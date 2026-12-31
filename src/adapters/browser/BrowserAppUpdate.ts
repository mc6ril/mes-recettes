import type { AppUpdateInterface } from '@/core/domain/install/interface';

/** Sans service worker, l'app fonctionne comme avant : aucune mise à jour n'est jamais annoncée. */
export class BrowserAppUpdate implements AppUpdateInterface {
  readonly #listeners = new Set<() => void>();
  #waiting: ServiceWorker | null = null;

  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  getSnapshot = (): boolean => this.#waiting !== null;

  /** Build seulement : en développement, le service worker garderait d'anciens fichiers. */
  start(enabled: boolean): void {
    if (!enabled || !('serviceWorker' in navigator)) {
      return;
    }
    void navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => this.#follow(registration))
      .catch(() => {});
  }

  apply(): void {
    if (!this.#waiting) {
      return;
    }
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), {
      once: true,
    });
    this.#waiting.postMessage('SKIP_WAITING');
  }

  #follow(registration: ServiceWorkerRegistration): void {
    if (registration.waiting) {
      this.#markReady(registration.waiting);
    }
    registration.addEventListener('updatefound', () => {
      const installing = registration.installing;
      installing?.addEventListener('statechange', () => {
        if (installing.state === 'installed') {
          this.#markReady(installing);
        }
      });
    });
    // Une app installée reste ouverte longtemps : on revérifie à chaque retour dessus.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        void registration.update().catch(() => {});
      }
    });
  }

  #markReady(worker: ServiceWorker): void {
    // Sans contrôleur, c'est la première installation, pas une mise à jour.
    if (!navigator.serviceWorker.controller) {
      return;
    }
    this.#waiting = worker;
    this.#listeners.forEach((listener) => listener());
  }
}
