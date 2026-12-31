import { useEffect, useSyncExternalStore } from 'react';
import type { SyncState } from '@/core/domain/sync/interface';
import { errorMessage } from '@/ui/errorMessages';
import { useContainer } from './useContainer';
import { useToast } from './useReport';

export const useSyncState = (): SyncState => {
  const { sync } = useContainer();
  return useSyncExternalStore(sync.subscribe, sync.getSnapshot);
};

/** Signale une modification refusée après coup par le serveur. */
export const useSyncErrors = () => {
  const { sync } = useContainer();
  const { error } = useSyncState();
  const show = useToast();
  useEffect(() => {
    if (error) {
      show(errorMessage(error), 'error');
      sync.clearError();
    }
  }, [error, show, sync]);
};

export const useAppUpdate = () => {
  const { appUpdate } = useContainer();
  const ready = useSyncExternalStore(appUpdate.subscribe, appUpdate.getSnapshot);
  return { ready, apply: () => appUpdate.apply() };
};
