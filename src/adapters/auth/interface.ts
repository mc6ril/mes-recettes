import type { User } from 'firebase/auth';

export interface GoogleWindowInterface {
  signIn(): Promise<User>;
  /** Personne connectée au retour de Google, null si on n'en revient pas. */
  resume(): Promise<User | null>;
  prepareConfirmation(user: User): Promise<void>;
  confirm(): Promise<User>;
}
