import { type FirebaseApp, initializeApp } from 'firebase/app';
import {
  type Auth,
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  initializeAuth,
  inMemoryPersistence,
  signInWithPopup,
  type User,
} from 'firebase/auth';

/** Ouvre la fenêtre Google et renvoie la personne qui s'y connecte. */
export type GoogleSignIn = () => Promise<User>;

/**
 * Connexion Google à part de l'app. Sur téléphone, Firebase attend ce module avant de reconnaître une
 * session, même déjà ouverte : seul l'écran de connexion doit payer cette attente. À appeler avant le
 * clic, car Safari bloque une fenêtre qui s'ouvre trop tard.
 */
export const prepareGoogleWindow = (app: FirebaseApp, configure: (auth: Auth) => Auth): GoogleSignIn => {
  const auth = configure(
    initializeAuth(initializeApp(app.options, 'google'), {
      persistence: inMemoryPersistence,
      popupRedirectResolver: browserPopupRedirectResolver,
    }),
  );
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return async () => (await signInWithPopup(auth, provider)).user;
};
