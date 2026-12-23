import {
  type Auth,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
  updateCurrentUser,
  updateProfile,
} from 'firebase/auth';
import type { AuthGatewayInterface, AuthListener } from '@/core/auth/interface';
import type { AuthUser, SignUpCredentials } from '@/core/auth/model';
import { type AppErrorCode, fail, ok, type Result } from '@/core/shared/errors';
import type { GoogleSignIn } from './googleWindow';

const ERROR_CODES: Record<string, AppErrorCode> = {
  'auth/invalid-credential': 'auth-invalid-credentials',
  'auth/invalid-login-credentials': 'auth-invalid-credentials',
  'auth/wrong-password': 'auth-invalid-credentials',
  'auth/user-not-found': 'auth-invalid-credentials',
  'auth/email-already-in-use': 'auth-email-taken',
  'auth/weak-password': 'auth-password-too-short',
  'auth/invalid-email': 'auth-email-invalid',
  'auth/missing-email': 'auth-email-invalid',
  'auth/missing-password': 'auth-password-empty',
  'auth/too-many-requests': 'auth-too-many-requests',
  'auth/network-request-failed': 'auth-network',
  'auth/popup-closed-by-user': 'auth-cancelled',
  'auth/cancelled-popup-request': 'auth-cancelled',
  'auth/user-cancelled': 'auth-cancelled',
  'auth/popup-blocked': 'auth-popup-blocked',
  'auth/account-exists-with-different-credential': 'auth-other-provider',
  'auth/user-disabled': 'auth-user-disabled',
  'auth/operation-not-allowed': 'auth-provider-disabled',
  'auth/unauthorized-domain': 'auth-unauthorized-domain',
};

export const authErrorCode = (error: unknown): AppErrorCode => {
  const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : null;
  return (typeof code === 'string' && ERROR_CODES[code]) || 'auth-failed';
};

const withFreshClaims = async (user: User): Promise<User> => {
  if (!user.emailVerified) {
    return user;
  }
  try {
    const token = await user.getIdTokenResult();
    if (token.claims.email_verified !== true) {
      await user.getIdToken(true);
    }
  } catch {
    // Hors ligne : la session reste ouverte, le jeton sera rafraîchi au retour du réseau.
  }
  return user;
};

const toAuthUser = (user: User): AuthUser => ({
  id: user.uid,
  email: user.email,
  displayName: user.displayName,
  emailVerified: user.emailVerified,
});

const attempt = async <T>(operation: () => Promise<T>): Promise<Result<T>> => {
  try {
    return ok(await operation());
  } catch (error) {
    return fail(authErrorCode(error));
  }
};

export class FirebaseAuthGateway implements AuthGatewayInterface {
  readonly #auth: Auth;
  readonly #prepareGoogle: () => GoogleSignIn;
  #google: GoogleSignIn | null = null;

  constructor(auth: Auth, prepareGoogle: () => GoogleSignIn) {
    this.#auth = auth;
    this.#prepareGoogle = prepareGoogle;
  }

  #googleSignIn(): GoogleSignIn {
    this.#google ??= this.#prepareGoogle();
    return this.#google;
  }

  /**
   * Annonce chaque changement de session, dans l'ordre. Un jeton émis avant la confirmation de
   * l'adresse la croit non confirmée pendant jusqu'à une heure (les règles Firestore refuseraient
   * tout) : il est rafraîchi avant d'annoncer un utilisateur confirmé.
   * Sans session, la connexion Google se prépare aussitôt : l'écran suivant est celui de connexion.
   */
  onChange(listener: AuthListener): () => void {
    let queue = Promise.resolve();
    return onAuthStateChanged(this.#auth, (user) => {
      if (!user) {
        this.#googleSignIn();
      }
      queue = queue.then(async () => listener(user ? toAuthUser(await withFreshClaims(user)) : null));
    });
  }

  async signUp({ displayName, email, password }: SignUpCredentials): Promise<Result<AuthUser>> {
    const created = await attempt(() => createUserWithEmailAndPassword(this.#auth, email, password));
    if (!created.ok) {
      return created;
    }
    const { user } = created.value;
    // Le compte est créé : un prénom non enregistré ne doit pas faire échouer l'inscription.
    const named = await attempt(() => updateProfile(user, { displayName }));
    return ok({ ...toAuthUser(user), displayName: named.ok ? displayName : user.displayName });
  }

  async signIn(email: string, password: string): Promise<Result<AuthUser>> {
    const signedIn = await attempt(() => signInWithEmailAndPassword(this.#auth, email, password));
    return signedIn.ok ? ok(toAuthUser(signedIn.value.user)) : signedIn;
  }

  async signInWithGoogle(): Promise<Result<AuthUser>> {
    const signedIn = await attempt(this.#googleSignIn());
    if (!signedIn.ok) {
      return signedIn;
    }
    const { value: user } = signedIn;
    const opened = await attempt(() => updateCurrentUser(this.#auth, user));
    return opened.ok ? ok(toAuthUser(user)) : opened;
  }

  signOut(): Promise<Result<void>> {
    return attempt(() => signOut(this.#auth));
  }

  async sendPasswordReset(email: string): Promise<Result<void>> {
    const sent = await attempt(() => sendPasswordResetEmail(this.#auth, email));
    // Ne pas révéler si un compte existe pour cette adresse.
    if (!sent.ok && sent.error.code === 'auth-invalid-credentials') {
      return ok(undefined);
    }
    return sent;
  }

  async sendEmailVerification(): Promise<Result<void>> {
    const user = this.#auth.currentUser;
    if (!user) {
      return fail('auth-failed');
    }
    return attempt(() => sendEmailVerification(user));
  }

  async reloadUser(): Promise<Result<AuthUser | null>> {
    const user = this.#auth.currentUser;
    if (!user) {
      return ok(null);
    }
    // Nouveau jeton forcé : la confirmation d'adresse doit aussi être visible côté règles de sécurité.
    const reloaded = await attempt(async () => {
      await reload(user);
      await user.getIdToken(true);
    });
    return reloaded.ok ? ok(toAuthUser(user)) : reloaded;
  }
}
