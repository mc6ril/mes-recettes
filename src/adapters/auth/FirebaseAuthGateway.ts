import {
  type Auth,
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
  updateCurrentUser,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import type { AuthGatewayInterface, AuthListener } from '@/core/domain/auth/interface';
import type { AuthUser, SignUpCredentials } from '@/core/domain/auth/model';
import { type AppErrorCode, fail, ok, type Result } from '@/core/shared/errors';
import type { GoogleWindowInterface } from './interface';
import { isConfirmedInStoredToken, refuseSessionRequests } from './sessionRequests';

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
  'auth/user-mismatch': 'auth-other-account',
  'auth/user-disabled': 'auth-user-disabled',
  'auth/operation-not-allowed': 'auth-provider-disabled',
  'auth/unauthorized-domain': 'auth-unauthorized-domain',
};

export const authErrorCode = (error: unknown): AppErrorCode => {
  const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : null;
  return (typeof code === 'string' && ERROR_CODES[code]) || 'auth-failed';
};

/** Vérifier la session rouvre les connexions de Firestore : on laisse d'abord arriver les nouveautés. */
const VERIFY_AFTER_MS = 5000;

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
  hasPassword: user.providerData.some(({ providerId }) => providerId === EmailAuthProvider.PROVIDER_ID),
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
  readonly #prepareGoogle: () => GoogleWindowInterface;
  #google: GoogleWindowInterface | null = null;

  constructor(auth: Auth, prepareGoogle: () => GoogleWindowInterface) {
    this.#auth = auth;
    this.#prepareGoogle = prepareGoogle;
  }

  #googleWindow(): GoogleWindowInterface {
    this.#google ??= this.#prepareGoogle();
    return this.#google;
  }

  /**
   * Annonce chaque changement de session, dans l'ordre. Un jeton émis avant la confirmation de
   * l'adresse la croit non confirmée pendant jusqu'à une heure (les règles Firestore refuseraient
   * tout) : il est rafraîchi avant d'annoncer un utilisateur confirmé.
   * Sans session, la connexion Google se prépare aussitôt : l'écran suivant est celui de connexion.
   * Au retour de Google, la personne est connectée avant : cet écran ne réapparaît pas entre-temps.
   * À l'ouverture, la session gardée sur l'appareil est annoncée sans attendre le réseau, puis vérifiée.
   * Une adresse pas encore confirmée attend la vérification : elle l'a peut-être été entre-temps.
   */
  onChange(listener: AuthListener): void {
    let queue = Promise.resolve();
    let opening = true;
    const allowSessionRequests = refuseSessionRequests();
    onAuthStateChanged(this.#auth, (user) => {
      const restored = opening;
      opening = false;
      allowSessionRequests();
      if (!user) {
        this.#googleWindow();
      }
      queue = queue.then(async () => {
        if (user && restored) {
          if (user.emailVerified && isConfirmedInStoredToken(user)) {
            listener(toAuthUser(user));
            setTimeout(() => void this.#verify(user, listener), VERIFY_AFTER_MS);
            return;
          }
          await this.#verify(user, listener);
          return;
        }
        if (user) {
          listener(toAuthUser(await withFreshClaims(user)));
          return;
        }
        const resumed = await this.#resumeGoogle();
        if (!resumed.ok) {
          listener(null, resumed.error);
        } else if (!resumed.value) {
          listener(null);
        }
      });
    });
  }

  /** Relit le profil. Firebase ferme lui-même une session refusée ; sans réseau, elle reste ouverte. */
  async #verify(user: User, listener: AuthListener): Promise<void> {
    if (this.#auth.currentUser !== user) {
      return;
    }
    await attempt(() => reload(user));
    const verified = await withFreshClaims(user);
    if (this.#auth.currentUser === user) {
      listener(toAuthUser(verified));
    }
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
    const signedIn = await attempt(() => this.#googleWindow().signIn());
    return signedIn.ok ? this.#open(signedIn.value) : signedIn;
  }

  /** Ouvre la session, que `onChange` annonce ensuite ; null si on ne revient pas de Google. */
  async #resumeGoogle(): Promise<Result<AuthUser | null>> {
    const resumed = await attempt(() => this.#googleWindow().resume());
    if (!resumed.ok) {
      return resumed;
    }
    return resumed.value ? this.#open(resumed.value) : ok(null);
  }

  async #open(user: User): Promise<Result<AuthUser>> {
    const opened = await attempt(() => updateCurrentUser(this.#auth, user));
    return opened.ok ? ok(toAuthUser(user)) : opened;
  }

  signOut(): Promise<Result<void>> {
    return attempt(() => signOut(this.#auth));
  }

  async prepareGoogleConfirmation(): Promise<void> {
    const user = this.#auth.currentUser;
    if (user) {
      await attempt(() => this.#googleWindow().prepareConfirmation(user));
    }
  }

  async confirmIdentity(password: string | null): Promise<Result<void>> {
    const user = this.#auth.currentUser;
    if (!user?.email) {
      return fail('auth-failed');
    }
    if (password !== null) {
      const credential = EmailAuthProvider.credential(user.email, password);
      const confirmed = await attempt(() => reauthenticateWithCredential(user, credential));
      return confirmed.ok ? ok(undefined) : confirmed;
    }
    const confirmed = await attempt(() => this.#googleWindow().confirm());
    return confirmed.ok ? attempt(() => updateCurrentUser(this.#auth, confirmed.value)) : confirmed;
  }

  changePassword(password: string): Promise<Result<void>> {
    return this.#withCurrentUser((user) => updatePassword(user, password));
  }

  deleteAccount(): Promise<Result<void>> {
    return this.#withCurrentUser(deleteUser);
  }

  async #withCurrentUser(action: (user: User) => Promise<void>): Promise<Result<void>> {
    const user = this.#auth.currentUser;
    return user ? attempt(() => action(user)) : fail('auth-failed');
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
