import type { NetworkInterface } from '@/core/domain/sync/interface';

export class BrowserNetwork implements NetworkInterface {
  follow(listener: (online: boolean) => void): () => void {
    const update = () => listener(navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }
}
