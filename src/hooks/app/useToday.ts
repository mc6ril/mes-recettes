import { useSyncExternalStore } from 'react';
import { dayKey } from '@/core/shared/time';

const subscribe = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
};

const today = () => dayKey(new Date());

export const useToday = (): string => useSyncExternalStore(subscribe, today);
