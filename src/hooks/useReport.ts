import { useCallback, useContext } from 'react';
import type { Result } from '@/core/shared/errors';
import { errorMessage } from '@/ui/errorMessages';
import { ToastContext } from '@/ui/providers/ToastProvider';

export const useToast = () => useContext(ToastContext);

/** Annonce le résultat d'une action : message de succès éventuel, ou l'erreur. Renvoie vrai si elle a réussi. */
export const useReport = () => {
  const show = useToast();
  return useCallback(
    (result: Result<unknown>, success?: string): boolean => {
      if (!result.ok) {
        show(errorMessage(result.error), 'error');
      } else if (success) {
        show(success);
      }
      return result.ok;
    },
    [show],
  );
};
