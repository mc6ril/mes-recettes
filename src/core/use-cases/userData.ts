import type { LocalDataInterface } from '@/core/domain/sync/interface';
import type { AuthSession } from '@/core/store/AuthSession';
import type { KitchenStore } from '@/core/store/KitchenStore';

type UserDataPorts = {
  session: Pick<AuthSession, 'subscribe' | 'getSnapshot'>;
  store: Pick<KitchenStore, 'open' | 'close'>;
  localData: LocalDataInterface;
  onClearError: (error: unknown) => void;
};

/** Ouvre les données à la connexion ; à la déconnexion, les ferme et les efface de l'appareil. */
export const bindUserData = ({ session, store, localData, onClearError }: UserDataPorts): (() => void) => {
  let openedFor: string | null = null;
  let clearing = Promise.resolve();
  const update = () => {
    const { status, user } = session.getSnapshot();
    const userId = status === 'signed-in' && user ? user.id : null;
    if (userId === openedFor || status === 'checking') {
      return;
    }
    const hadData = openedFor !== null;
    openedFor = userId;
    if (hadData) {
      store.close();
      clearing = clearing.then(() => localData.clear()).catch(onClearError);
    }
    if (userId) {
      // Une base en cours d'effacement ne doit pas être rouverte.
      void clearing.then(() => {
        if (openedFor === userId) {
          store.open(userId, user?.email);
        }
      });
    }
  };
  update();
  return session.subscribe(update);
};
