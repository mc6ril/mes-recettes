import type { PendingInvitationInterface } from '@/core/domain/household/interface';

/**
 * Lien ouvert avant la connexion, gardé dans le navigateur (survit à l'onglet ouvert par le lien de
 * confirmation d'adresse). Effacé à la déconnexion avec les autres données de l'application.
 */
export const browserPendingInvitation = (
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>,
  key: string,
): PendingInvitationInterface => ({
  remember: (token) => {
    try {
      storage.setItem(key, token);
    } catch {
      // Sans stockage, il suffira de rouvrir le lien une fois connecté.
    }
  },
  pending: () => {
    try {
      return storage.getItem(key);
    } catch {
      return null;
    }
  },
  forget: () => {
    try {
      storage.removeItem(key);
    } catch {
      // Rien n'a pu être gardé.
    }
  },
});
