import { toSyncFailure } from '@/adapters/firestore/documents/firestoreErrors';
import type { WriteTrackerInterface } from '@/core/domain/sync/interface';
import { ok, type Result } from '@/core/shared/errors';
import type { FirestoreWriterInterface } from './interface';

export class FirestoreWriter implements FirestoreWriterInterface {
  readonly #tracker: WriteTrackerInterface;

  constructor(tracker: WriteTrackerInterface) {
    this.#tracker = tracker;
  }

  send(write: () => Promise<unknown>): Result<void> {
    try {
      this.#tracker.track(write().then(() => ok(undefined), toSyncFailure));
      return ok(undefined);
    } catch (error) {
      return toSyncFailure(error);
    }
  }
}
