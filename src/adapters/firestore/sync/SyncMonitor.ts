import { toSyncFailure } from '@/adapters/firestore/documents/firestoreErrors';
import type { SyncGatewayInterface, SyncState } from '@/core/domain/sync/interface';
import { fail, ok, type Result } from '@/core/shared/errors';

/** Suit les écritures envoyées en arrière-plan : nombre en attente, dernière erreur, état du réseau. */
export class SyncMonitor implements SyncGatewayInterface {
  readonly #listeners = new Set<() => void>();
  #state: SyncState = { online: true, pending: 0, error: null };

  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  getSnapshot = (): SyncState => this.#state;

  #patch(patch: Partial<SyncState>) {
    this.#state = { ...this.#state, ...patch };
    this.#listeners.forEach((listener) => listener());
  }

  /** Lance une écriture sans l'attendre : l'écran affiche déjà le résultat, l'échec sera signalé. */
  track(write: () => Promise<unknown>): Result<void> {
    let sending: Promise<unknown>;
    try {
      sending = write();
    } catch (error) {
      return toSyncFailure(error);
    }
    this.#patch({ pending: this.#state.pending + 1 });
    sending.then(
      () => this.#patch({ pending: this.#state.pending - 1 }),
      (error: unknown) =>
        this.#patch({ pending: this.#state.pending - 1, error: toSyncFailure(error).error }),
    );
    return ok(undefined);
  }

  setOnline(online: boolean) {
    if (online !== this.#state.online) {
      this.#patch({ online });
    }
  }

  clearError = () => this.#patch({ error: null });

  flush(timeoutMs: number): Promise<Result<void>> {
    if (this.#state.pending === 0) {
      return Promise.resolve(ok(undefined));
    }
    return new Promise((resolve) => {
      const finish = (result: Result<void>) => {
        clearTimeout(timer);
        stop();
        resolve(result);
      };
      const stop = this.subscribe(() => {
        if (this.#state.pending === 0) {
          finish(ok(undefined));
        }
      });
      const timer = setTimeout(() => finish(fail('sync-pending-writes')), timeoutMs);
    });
  }
}
