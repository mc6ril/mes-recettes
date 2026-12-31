import type { FirebaseApp } from 'firebase/app';
import { connectFirestoreEmulator, type Firestore } from 'firebase/firestore';
import { toSyncFailure } from '@/adapters/firestore/documents/firestoreErrors';
import type { SyncMarksInterface } from '@/adapters/firestore/sync/interface';
import type { LocalDataInterface } from '@/core/domain/sync/interface';
import { ok, type Result } from '@/core/shared/errors';
import { closeBrowserFirestore, openBrowserFirestore } from './browserFirestore';

const EMULATOR = { host: '127.0.0.1', port: 8080 };

/** Base ouverte à la première demande ; fermée et effacée de l'appareil à la déconnexion. */
export class BrowserDatabase implements LocalDataInterface {
  readonly #app: FirebaseApp | null;
  readonly #emulated: boolean;
  readonly #marks: SyncMarksInterface;
  #db: Firestore | null = null;

  constructor(app: FirebaseApp | null, emulated: boolean, marks: SyncMarksInterface) {
    this.#app = app;
    this.#emulated = emulated;
    this.#marks = marks;
  }

  open = (): Firestore => {
    if (!this.#app) {
      throw new Error('Configuration Firebase absente');
    }
    if (!this.#db) {
      this.#db = openBrowserFirestore(this.#app);
      if (this.#emulated) {
        connectFirestoreEmulator(this.#db, EMULATOR.host, EMULATOR.port);
      }
    }
    return this.#db;
  };

  async clear(): Promise<Result<void>> {
    const db = this.#db;
    this.#db = null;
    this.#marks.clear();
    try {
      if (db) {
        await closeBrowserFirestore(db);
      }
      return ok(undefined);
    } catch (error) {
      return toSyncFailure(error);
    }
  }
}
