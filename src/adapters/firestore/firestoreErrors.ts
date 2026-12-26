import { type AppErrorCode, type Failure, fail } from '@/core/shared/errors';

const CODES: Record<string, AppErrorCode> = {
  'permission-denied': 'sync-permission-denied',
  unauthenticated: 'sync-permission-denied',
  unavailable: 'sync-offline',
  'deadline-exceeded': 'sync-offline',
  'resource-exhausted': 'sync-quota-exceeded',
};

export const codeOf = (error: unknown): string =>
  typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';

/** Traduit une erreur Firestore en code typé ; le détail technique n'est pas exposé. */
export const toSyncFailure = (error: unknown): Failure => fail(CODES[codeOf(error)] ?? 'sync-failed');
