import { createContext, type ReactNode, useCallback, useState } from 'react';
import { t } from '@/ui/locales/t';

/** Une page entière attend, ou une action lancée depuis une page déjà affichée. */
export type LoadingKind = 'page' | 'action';

/** Déclare une attente ; la fonction renvoyée la termine. */
export type StartLoading = (kind: LoadingKind) => () => void;

export const LoadingContext = createContext<StartLoading>(() => () => {});

/** Réunit toutes les attentes ; index.css montre le dessin qui correspond tant qu'il en reste une. */
const LoadingProvider = ({ children }: { children: ReactNode }) => {
  const [waiting, setWaiting] = useState({ page: 0, action: 0 });
  const start = useCallback<StartLoading>((kind) => {
    const add = (count: number) => setWaiting((current) => ({ ...current, [kind]: current[kind] + count }));
    add(1);
    return () => add(-1);
  }, []);
  const shown = (['page', 'action'] as const).find((kind) => waiting[kind] > 0);

  return (
    <LoadingContext value={start}>
      {children}
      <div role="status" className="sr-only" data-loading={shown}>
        {shown && t('app.loading')}
      </div>
    </LoadingContext>
  );
};

export default LoadingProvider;
