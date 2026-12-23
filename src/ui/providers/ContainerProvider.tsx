import { createContext, type ReactNode } from 'react';
import type { Container } from '@/app/container';

export const ContainerContext = createContext<Container | null>(null);

type ContainerProviderProps = { container: Container; children: ReactNode };

const ContainerProvider = ({ container, children }: ContainerProviderProps) => (
  <ContainerContext value={container}>{children}</ContainerContext>
);

export default ContainerProvider;
