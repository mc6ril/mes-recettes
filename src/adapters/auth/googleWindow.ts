import { type FirebaseApp, initializeApp } from 'firebase/app';
import {
  type Auth,
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  initializeAuth,
  inMemoryPersistence,
  reauthenticateWithPopup,
  signInWithPopup,
  type User,
  updateCurrentUser,
} from 'firebase/auth';
import type { GoogleSignInMode } from '@/core/domain/auth/googleSignInMode';
import { resumeRedirect, startRedirect } from './googleRedirect';

export type GoogleWindow = {
  signIn: () => Promise<User>;
  /** Personne connectée au retour de Google, null si on n'en revient pas. */
  resume: () => Promise<User | null>;
  prepareConfirmation: (user: User) => Promise<void>;
  confirm: () => Promise<User>;
};

/**
 * Connexion Google à part de l'app. Sur téléphone, Firebase attend ce module avant de reconnaître une
 * session, même déjà ouverte : seul l'écran de connexion doit payer cette attente. À appeler avant le
 * clic, car Safari bloque une fenêtre qui s'ouvre trop tard.
 */
export const prepareGoogleWindow = (
  app: FirebaseApp,
  configure: (auth: Auth) => Auth,
  mode: GoogleSignInMode,
): GoogleWindow => {
  const auth = configure(
    initializeAuth(initializeApp(app.options, 'google'), {
      persistence: inMemoryPersistence,
      popupRedirectResolver: browserPopupRedirectResolver,
    }),
  );
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return {
    signIn: async () =>
      mode === 'redirect' ? startRedirect(auth, provider) : (await signInWithPopup(auth, provider)).user,
    resume: () => resumeRedirect(auth),
    prepareConfirmation: (user) => updateCurrentUser(auth, user),
    confirm: async () => {
      if (!auth.currentUser) {
        throw new Error('Confirmation Google non préparée');
      }
      return (await reauthenticateWithPopup(auth.currentUser, provider)).user;
    },
  };
};
