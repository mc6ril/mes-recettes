import type { SyncMark, SyncMarksInterface } from '@/adapters/firestore/sync/interface';

const KEY = 'mes-recettes:synchro';

const isMark = (value: unknown): value is SyncMark =>
  typeof value === 'object' &&
  value !== null &&
  ['seconds', 'nanoseconds', 'count', 'completeAt'].every((field) =>
    Number.isFinite(Reflect.get(value, field)),
  );

export class BrowserSyncMarks implements SyncMarksInterface {
  readonly #storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

  constructor(storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>) {
    this.#storage = storage;
  }

  read(path: string): SyncMark | null {
    const mark: unknown = Reflect.get(this.#all(), path);
    return isMark(mark) ? mark : null;
  }

  save(path: string, mark: SyncMark): void {
    try {
      this.#storage.setItem(KEY, JSON.stringify({ ...this.#all(), [path]: mark }));
    } catch {
      return;
    }
  }

  clear(): void {
    try {
      this.#storage.removeItem(KEY);
    } catch {
      return;
    }
  }

  #all(): object {
    try {
      const stored: unknown = JSON.parse(this.#storage.getItem(KEY) ?? '{}');
      return typeof stored === 'object' && stored !== null ? stored : {};
    } catch {
      return {};
    }
  }
}
