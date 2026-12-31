import type { AuthGatewayInterface } from '@/core/domain/auth/interface';
import {
  type AuthUser,
  needsEmailVerification,
  type SignInForm,
  type SignUpForm,
} from '@/core/domain/auth/model';
import { validateEmail, validateSignIn, validateSignUp } from '@/core/domain/auth/validation';
import { fail, ok, type Result } from '@/core/shared/errors';
import type { AuthUseCasesInterface } from './interface';

/** `flush` attend que les écritures en attente soient confirmées par le serveur. */
type AuthPorts = { gateway: AuthGatewayInterface; flush: () => Promise<Result<void>> };

export class AuthUseCases implements AuthUseCasesInterface {
  readonly #ports: AuthPorts;

  constructor(ports: AuthPorts) {
    this.#ports = ports;
  }

  async signUp(form: SignUpForm): Promise<Result<AuthUser>> {
    const credentials = validateSignUp(form);
    if (!credentials.ok) {
      return credentials;
    }
    const created = await this.#ports.gateway.signUp(credentials.value);
    if (created.ok) {
      // Le compte existe : un e-mail de vérification non parti ne doit pas faire échouer l'inscription.
      await this.#ports.gateway.sendEmailVerification();
    }
    return created;
  }

  async signIn(form: SignInForm): Promise<Result<AuthUser>> {
    const credentials = validateSignIn(form);
    return credentials.ok
      ? this.#ports.gateway.signIn(credentials.value.email, credentials.value.password)
      : credentials;
  }

  signInWithGoogle(): Promise<Result<AuthUser>> {
    return this.#ports.gateway.signInWithGoogle();
  }

  /** Les modifications faites hors ligne partent avant : les données locales sont ensuite effacées. */
  async signOut(): Promise<Result<void>> {
    const flushed = await this.#ports.flush();
    return flushed.ok ? this.#ports.gateway.signOut() : flushed;
  }

  /** Renvoie l'adresse normalisée à laquelle le lien a été envoyé. */
  async requestPasswordReset(email: string): Promise<Result<string>> {
    const validEmail = validateEmail(email);
    if (!validEmail.ok) {
      return validEmail;
    }
    const sent = await this.#ports.gateway.sendPasswordReset(validEmail.value);
    return sent.ok ? validEmail : sent;
  }

  resendEmailVerification(): Promise<Result<void>> {
    return this.#ports.gateway.sendEmailVerification();
  }

  async confirmEmailVerified(): Promise<Result<AuthUser>> {
    const reloaded = await this.#ports.gateway.reloadUser();
    if (!reloaded.ok) {
      return reloaded;
    }
    if (!reloaded.value) {
      return fail('auth-failed');
    }
    return needsEmailVerification(reloaded.value) ? fail('auth-email-not-verified') : ok(reloaded.value);
  }
}
