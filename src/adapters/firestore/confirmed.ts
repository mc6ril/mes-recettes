import { fail, ok, type Result } from '@/core/shared/errors';
import { toSyncFailure } from './firestoreErrors';

const CONFIRMATION_TIMEOUT_MS = 15000;

/**
 * Attend l'accusé de réception du serveur. Hors ligne, Firestore garde l'écriture sans jamais
 * répondre : le délai évite d'attendre indéfiniment.
 */
export const confirmed = async (
  write: () => Promise<unknown>,
  timeoutMs = CONFIRMATION_TIMEOUT_MS,
): Promise<Result<void>> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<'timeout'>((resolve) => {
    timer = setTimeout(() => resolve('timeout'), timeoutMs);
  });
  try {
    const outcome = await Promise.race([write().then(() => 'done' as const), timeout]);
    return outcome === 'done' ? ok(undefined) : fail('sync-offline');
  } catch (error) {
    return toSyncFailure(error);
  } finally {
    clearTimeout(timer);
  }
};
