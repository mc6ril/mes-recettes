import type { LocalDataInterface } from '@/core/domain/sync/interface';
import type { AppError } from '@/core/shared/errors';
import type { AuthSession } from '@/core/store/AuthSession';
import type { KitchenStoreInterface } from '@/core/store/interface';
import type { UserDataUseCasesInterface } from './interface';

type UserDataPorts = {
  session: Pick<AuthSession, 'subscribe' | 'getSnapshot'>;
  store: Pick<KitchenStoreInterface, 'open' | 'close'>;
  localData: LocalDataInterface;
  onClearError: (error: AppError) => void;
};

export class UserDataUseCases implements UserDataUseCasesInterface {
  readonly #ports: UserDataPorts;
  #openedFor: string | null = null;
  #clearing = Promise.resolve();

  constructor(ports: UserDataPorts) {
    this.#ports = ports;
  }

  follow(): () => void {
    this.#update();
    return this.#ports.session.subscribe(() => this.#update());
  }

  #update(): void {
    const { status, user } = this.#ports.session.getSnapshot();
    const userId = status === 'signed-in' && user ? user.id : null;
    if (userId === this.#openedFor || status === 'checking') {
      return;
    }
    const hadData = this.#openedFor !== null;
    this.#openedFor = userId;
    if (hadData) {
      this.#ports.store.close();
      this.#clearing = this.#clearing.then(() => this.#clear());
    }
    if (userId) {
      // Une base en cours d'effacement ne doit pas être rouverte.
      void this.#clearing.then(() => {
        if (this.#openedFor === userId) {
          this.#ports.store.open(userId, user?.email);
        }
      });
    }
  }

  async #clear(): Promise<void> {
    const cleared = await this.#ports.localData.clear();
    if (!cleared.ok) {
      this.#ports.onClearError(cleared.error);
    }
  }
}
