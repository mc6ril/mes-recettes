import type { AuthGatewayInterface } from '@/core/domain/auth/interface';
import {
  type AuthUser,
  needsEmailVerification,
  type SignInForm,
  type SignUpForm,
} from '@/core/domain/auth/model';
import { validateEmail, validateSignIn, validateSignUp } from '@/core/domain/auth/validation';
import { fail, ok, type Result } from '@/core/shared/errors';

/** `flush` attend que les écritures en attente soient confirmées par le serveur. */
export type AuthPorts = { gateway: AuthGatewayInterface; flush: () => Promise<Result<void>> };

export const createAuthUseCases = ({ gateway, flush }: AuthPorts) => ({
  signUp: async (form: SignUpForm): Promise<Result<AuthUser>> => {
    const credentials = validateSignUp(form);
    if (!credentials.ok) {
      return credentials;
    }
    const created = await gateway.signUp(credentials.value);
    if (created.ok) {
      // Le compte existe : un e-mail de vérification non parti ne doit pas faire échouer l'inscription.
      await gateway.sendEmailVerification();
    }
    return created;
  },

  signIn: async (form: SignInForm): Promise<Result<AuthUser>> => {
    const credentials = validateSignIn(form);
    return credentials.ok ? gateway.signIn(credentials.value.email, credentials.value.password) : credentials;
  },

  signInWithGoogle: (): Promise<Result<AuthUser>> => gateway.signInWithGoogle(),

  /** Les modifications faites hors ligne partent avant : les données locales sont ensuite effacées. */
  signOut: async (): Promise<Result<void>> => {
    const flushed = await flush();
    return flushed.ok ? gateway.signOut() : flushed;
  },

  /** Renvoie l'adresse normalisée à laquelle le lien a été envoyé. */
  requestPasswordReset: async (email: string): Promise<Result<string>> => {
    const validEmail = validateEmail(email);
    if (!validEmail.ok) {
      return validEmail;
    }
    const sent = await gateway.sendPasswordReset(validEmail.value);
    return sent.ok ? validEmail : sent;
  },

  resendEmailVerification: (): Promise<Result<void>> => gateway.sendEmailVerification(),

  confirmEmailVerified: async (): Promise<Result<AuthUser>> => {
    const reloaded = await gateway.reloadUser();
    if (!reloaded.ok) {
      return reloaded;
    }
    if (!reloaded.value) {
      return fail('auth-failed');
    }
    return needsEmailVerification(reloaded.value) ? fail('auth-email-not-verified') : ok(reloaded.value);
  },
});

export type AuthUseCases = ReturnType<typeof createAuthUseCases>;
