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

export type GoogleWindow = {
  signIn: () => Promise<User>;
  prepareConfirmation: (user: User) => Promise<void>;
  confirm: () => Promise<User>;
};

/**
 * Connexion Google à part de l'app. Sur téléphone, Firebase attend ce module avant de reconnaître une
 * session, même déjà ouverte : seul l'écran de connexion doit payer cette attente. À appeler avant le
 * clic, car Safari bloque une fenêtre qui s'ouvre trop tard.
 */
export const prepareGoogleWindow = (app: FirebaseApp, configure: (auth: Auth) => Auth): GoogleWindow => {
  const auth = configure(
    initializeAuth(initializeApp(app.options, 'google'), {
      persistence: inMemoryPersistence,
      popupRedirectResolver: browserPopupRedirectResolver,
    }),
  );
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return {
    signIn: async () => (await signInWithPopup(auth, provider)).user,
    prepareConfirmation: (user) => updateCurrentUser(auth, user),
    confirm: async () => {
      if (!auth.currentUser) {
        throw new Error('Confirmation Google non préparée');
      }
      return (await reauthenticateWithPopup(auth.currentUser, provider)).user;
    },
  };
};
