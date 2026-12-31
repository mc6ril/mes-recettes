import type { Result } from '@/core/shared/errors';

export type SyncMark = { seconds: number; nanoseconds: number; count: number; completeAt: number };

export interface SyncMarksInterface {
  read(path: string): SyncMark | null;
  save(path: string, mark: SyncMark): void;
  clear(): void;
}

export interface ChangeFeedInterface {
  start(): void;
  stop(): void;
}

export interface FirestoreWriterInterface {
  /** Lance une écriture sans l'attendre : l'écran affiche déjà le résultat, l'échec sera signalé. */
  send(write: () => Promise<unknown>): Result<void>;
}
