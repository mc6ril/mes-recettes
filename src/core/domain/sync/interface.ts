import type { AppError, Result } from '@/core/shared/errors';

export type SyncState = { online: boolean; pending: number; error: AppError | null };

/** État de l'envoi des modifications, observable par l'UI. */
export interface SyncGatewayInterface {
  subscribe(listener: () => void): () => void;
  getSnapshot(): SyncState;
  clearError(): void;
  /** Attend que les écritures en attente soient confirmées ; échoue après le délai. */
  flush(timeoutMs: number): Promise<Result<void>>;
}

/** Reçoit les écritures parties sans être attendues : l'écran montre déjà le résultat. */
export interface WriteTrackerInterface {
  track(sending: Promise<Result<void>>): void;
}

export interface SyncMonitorInterface extends SyncGatewayInterface, WriteTrackerInterface {
  setOnline(online: boolean): void;
}

export interface NetworkInterface {
  /** Donne l'état du réseau tout de suite, puis à chaque changement. */
  follow(listener: (online: boolean) => void): () => void;
}

/** Données de l'utilisateur sur l'appareil : effacées à la déconnexion. */
export interface LocalDataInterface {
  clear(): Promise<Result<void>>;
}
