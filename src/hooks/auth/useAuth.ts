import { useCallback, useState, useSyncExternalStore } from 'react';
import type { AuthUser } from '@/core/domain/auth/model';
import type { AppError, Result } from '@/core/shared/errors';
import type { AuthState } from '@/core/store/AuthSession';
import { useContainer } from '@/hooks/app/useContainer';
import { useLoading } from '@/hooks/app/useLoading';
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

/** Connexion Google abandonnée volontairement : rien à signaler. */
const messageFor = (error: AppError | null): string | null =>
  error && error.code !== 'auth-cancelled' ? errorMessage(error) : null;

/** Action d'un formulaire : envoi en cours et message d'erreur affiché sur place. */
export const useFormAction = (initialError: AppError | null = null) => {
  const [pending, setPending] = useState(false);
  useLoading(pending);
  const [error, setError] = useState(() => messageFor(initialError));

  /** Renvoie vrai en cas de succès ; sinon l'erreur est exposée. */
  const run = useCallback(async (action: () => Promise<Result<unknown>>): Promise<boolean> => {
    setPending(true);
    setError(null);
    const result = await action();
    setPending(false);
    if (!result.ok) {
      setError(messageFor(result.error));
    }
    return result.ok;
  }, []);

  return { pending, error, run };
};
