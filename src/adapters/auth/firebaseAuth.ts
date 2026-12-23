import type { FirebaseApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import type { AuthGatewayInterface } from '@/core/auth/interface';
import { FirebaseAuthGateway } from './FirebaseAuthGateway';

const EMULATOR_URL = 'http://127.0.0.1:9099';

/** Firebase Auth (session conservée dans le navigateur, e-mails en français). */
export const createFirebaseAuthGateway = (app: FirebaseApp, emulated: boolean): AuthGatewayInterface => {
  const auth = getAuth(app);
  auth.languageCode = 'fr';
  if (emulated) {
    connectAuthEmulator(auth, EMULATOR_URL, { disableWarnings: true });
  }
  return new FirebaseAuthGateway(auth);
};
