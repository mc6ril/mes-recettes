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
import type { GoogleWindowInterface } from './interface';

/**
 * Connexion Google à part de l'app. Sur téléphone, Firebase attend ce module avant de reconnaître une
 * session, même déjà ouverte : seul l'écran de connexion doit payer cette attente. À appeler avant le
 * clic, car Safari bloque une fenêtre qui s'ouvre trop tard.
 */
export class FirebaseGoogleWindow implements GoogleWindowInterface {
  readonly #auth: Auth;
  readonly #mode: GoogleSignInMode;
  readonly #provider = new GoogleAuthProvider();

  constructor(app: FirebaseApp, configure: (auth: Auth) => Auth, mode: GoogleSignInMode) {
    this.#auth = configure(
      initializeAuth(initializeApp(app.options, 'google'), {
        persistence: inMemoryPersistence,
        popupRedirectResolver: browserPopupRedirectResolver,
      }),
    );
    this.#mode = mode;
    this.#provider.setCustomParameters({ prompt: 'select_account' });
  }

  async signIn(): Promise<User> {
    return this.#mode === 'redirect'
      ? startRedirect(this.#auth, this.#provider)
      : (await signInWithPopup(this.#auth, this.#provider)).user;
  }

  resume(): Promise<User | null> {
    return resumeRedirect(this.#auth);
  }

  prepareConfirmation(user: User): Promise<void> {
    return updateCurrentUser(this.#auth, user);
  }

  async confirm(): Promise<User> {
    if (!this.#auth.currentUser) {
      throw new Error('Confirmation Google non préparée');
    }
    return (await reauthenticateWithPopup(this.#auth.currentUser, this.#provider)).user;
  }
}
