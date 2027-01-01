import { useContext, useLayoutEffect } from 'react';
import { LoadingContext, type LoadingKind } from '@/ui/providers/LoadingProvider';

/** Montre une attente tant que `active` est vrai. */
export const useLoading = (active: boolean, kind: LoadingKind = 'action'): void => {
  const start = useContext(LoadingContext);
  // Avant l'affichage : le dessin d'index.html reste en place quand l'app prend le relais.
  useLayoutEffect(() => (active ? start(kind) : undefined), [active, kind, start]);
};
