import type { PendingInvitationInterface } from '@/core/domain/household/interface';

/**
 * Lien ouvert avant la connexion, gardé dans le navigateur (survit à l'onglet ouvert par le lien de
 * confirmation d'adresse). Effacé à la déconnexion avec les autres données de l'application.
 */
export class BrowserPendingInvitation implements PendingInvitationInterface {
  readonly #storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
  readonly #key: string;

  constructor(storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>, key: string) {
    this.#storage = storage;
    this.#key = key;
  }

  remember(token: string): void {
    try {
      this.#storage.setItem(this.#key, token);
    } catch {
      // Sans stockage, il suffira de rouvrir le lien une fois connecté.
    }
  }

  pending(): string | null {
    try {
      return this.#storage.getItem(this.#key);
    } catch {
      return null;
    }
  }

  forget(): void {
    try {
      this.#storage.removeItem(this.#key);
    } catch {
      // Rien n'a pu être gardé.
    }
  }
}
