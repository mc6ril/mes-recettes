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
