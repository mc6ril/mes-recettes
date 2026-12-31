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

/** Données de l'utilisateur sur l'appareil : effacées à la déconnexion. */
export interface LocalDataInterface {
  clear(): Promise<void>;
}
