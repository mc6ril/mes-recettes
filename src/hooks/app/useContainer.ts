import { useContext } from 'react';
import type { Container } from '@/app/container';
import { ContainerContext } from '@/ui/providers/ContainerProvider';

export const useContainer = (): Container => {
  const container = useContext(ContainerContext);
  if (!container) {
    throw new Error('ContainerProvider manquant');
  }
  return container;
};
