import { useCallback, useSyncExternalStore } from 'react';
import { useContainer } from '@/hooks/app/useContainer';

export const useAppInstall = () => {
  const { appInstall } = useContainer();
  const subscribe = useCallback((listener: () => void) => appInstall.subscribe(listener), [appInstall]);
  const state = useSyncExternalStore(subscribe, () => appInstall.getSnapshot());
  return { state, install: () => appInstall.install() };
};
