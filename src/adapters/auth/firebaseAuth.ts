import type { FirebaseApp } from 'firebase/app';
import {
  type Auth,
  browserLocalPersistence,
  browserSessionPersistence,
  connectAuthEmulator,
  indexedDBLocalPersistence,
  initializeAuth,
} from 'firebase/auth';
import type { GoogleSignInMode } from '@/core/domain/auth/googleSignInMode';
import type { AuthGatewayInterface } from '@/core/domain/auth/interface';
import { FirebaseAuthGateway } from './FirebaseAuthGateway';
import { FirebaseGoogleWindow } from './FirebaseGoogleWindow';

const EMULATOR_URL = 'http://127.0.0.1:9099';

/** Firebase Auth (session conservée dans le navigateur, e-mails en français). */
export const createFirebaseAuthGateway = (
  app: FirebaseApp,
  emulated: boolean,
  googleMode: GoogleSignInMode,
): AuthGatewayInterface => {
  const configure = (auth: Auth): Auth => {
    auth.languageCode = 'fr';
    if (emulated) {
      connectAuthEmulator(auth, EMULATOR_URL, { disableWarnings: true });
    }
    return auth;
  };
  // Comme getAuth, sans le module Google (voir FirebaseGoogleWindow).
  const auth = configure(
    initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence],
    }),
  );
  return new FirebaseAuthGateway(auth, () => new FirebaseGoogleWindow(app, configure, googleMode));
};
