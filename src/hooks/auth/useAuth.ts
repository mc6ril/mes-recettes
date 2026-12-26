import { useCallback, useState, useSyncExternalStore } from 'react';
import type { AuthUser } from '@/core/auth/model';
import type { Result } from '@/core/shared/errors';
import type { AuthState } from '@/core/store/AuthSession';
import { useContainer } from '@/hooks/app/useContainer';
import { errorMessage } from '@/ui/errorMessages';

export const useAuthState = (): AuthState => {
  const { session } = useContainer();
  return useSyncExternalStore(session.subscribe, session.getSnapshot);
};

export const useCurrentUser = (): AuthUser => {
  const { user } = useAuthState();
  if (!user) {
    throw new Error('Utilisateur non connecté');
  }
  return user;
};

/** Action d'un formulaire : envoi en cours et message d'erreur affiché sur place. */
export const useFormAction = () => {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Renvoie vrai en cas de succès ; sinon l'erreur est exposée. */
  const run = useCallback(async (action: () => Promise<Result<unknown>>): Promise<boolean> => {
    setPending(true);
    setError(null);
    const result = await action();
    setPending(false);
    // Fenêtre Google fermée volontairement : rien à signaler.
    if (!result.ok && result.error.code !== 'auth-cancelled') {
      setError(errorMessage(result.error));
    }
    return result.ok;
  }, []);

  return { pending, error, run };
};
