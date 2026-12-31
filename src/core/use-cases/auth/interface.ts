import type { AuthUser, SignInForm, SignUpForm } from '@/core/domain/auth/model';
import type { Result } from '@/core/shared/errors';

export interface AuthUseCasesInterface {
  signUp(form: SignUpForm): Promise<Result<AuthUser>>;
  signIn(form: SignInForm): Promise<Result<AuthUser>>;
  signInWithGoogle(): Promise<Result<AuthUser>>;
  signOut(): Promise<Result<void>>;
  requestPasswordReset(email: string): Promise<Result<string>>;
  resendEmailVerification(): Promise<Result<void>>;
  confirmEmailVerified(): Promise<Result<AuthUser>>;
}

export interface UserDataUseCasesInterface {
  /** Ouvre les données à la connexion ; à la déconnexion, les ferme et les efface de l'appareil. */
  follow(): () => void;
}
