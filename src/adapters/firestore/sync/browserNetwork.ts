import type { SyncMonitor } from './SyncMonitor';

/** Reporte l'état du réseau du navigateur. */
export const watchBrowserNetwork = (monitor: SyncMonitor): void => {
  const update = () => monitor.setOnline(navigator.onLine);
  update();
  window.addEventListener('online', update);
  window.addEventListener('offline', update);
};
