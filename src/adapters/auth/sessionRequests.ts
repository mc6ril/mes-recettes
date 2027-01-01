import type { User } from 'firebase/auth';

const SESSION_REQUEST = /\b(identitytoolkit|securetoken)\.googleapis\.com\//;

const addressOf = (input: RequestInfo | URL): string =>
  input instanceof Request ? input.url : input.toString();

/**
 * Refuse les appels de session jusqu'à l'appel de la fonction renvoyée. Firebase rouvre alors la session
 * gardée sur l'appareil, comme hors ligne, au lieu d'attendre le réseau. Voir l'ADR 0013.
 */
export const refuseSessionRequests = (scope: { fetch: typeof fetch } = globalThis): (() => void) => {
  const original = scope.fetch;
  let opening = true;
  const refusing: typeof fetch = (input, init) =>
    opening && SESSION_REQUEST.test(addressOf(input))
      ? Promise.reject(new TypeError('Session vérifiée après l’ouverture'))
      : original.call(scope, input, init);
  scope.fetch = refusing;
  return () => {
    opening = false;
    if (scope.fetch === refusing) {
      scope.fetch = original;
    }
  };
};

const payloadOf = (token: string): unknown => {
  const [, payload = ''] = token.split('.');
  return JSON.parse(atob(payload.replaceAll('-', '+').replaceAll('_', '/')));
};

/** Les règles Firestore lisent le jeton, pas le profil : lu sur l'appareil, même expiré. */
export const isConfirmedInStoredToken = (user: Pick<User, 'toJSON'>): boolean => {
  try {
    const { stsTokenManager } = user.toJSON() as { stsTokenManager: { accessToken: string } };
    const claims = payloadOf(stsTokenManager.accessToken);
    return typeof claims === 'object' && claims !== null && Reflect.get(claims, 'email_verified') === true;
  } catch {
    return false;
  }
};
