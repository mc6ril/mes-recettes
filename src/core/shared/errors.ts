export const APP_ERROR_CODES = [
  'auth-not-configured',
  'auth-name-empty',
  'auth-email-invalid',
  'auth-password-empty',
  'auth-password-too-short',
  'auth-password-mismatch',
  'auth-invalid-credentials',
  'auth-password-wrong',
  'auth-other-account',
  'auth-email-taken',
  'auth-too-many-requests',
  'auth-network',
  'auth-cancelled',
  'auth-popup-blocked',
  'auth-other-provider',
  'auth-user-disabled',
  'auth-provider-disabled',
  'auth-unauthorized-domain',
  'auth-email-not-verified',
  'auth-failed',
  'household-name-empty',
  'household-not-ready',
  'invitation-not-found',
  'invitation-expired',
  'invitation-used',
  'invitation-already-member',
  'friend-own-household',
  'friend-already',
  'friend-own-email',
  'friend-already-asked',
  'friends-full',
  'recipe-title-empty',
  'recipe-ingredients-empty',
  'recipe-variant-empty',
  'recipe-variant-unknown',
  'recipe-steps-empty',
  'recipe-number-invalid',
  'recipe-not-found',
  'recipe-already-shared',
  'recipe-not-shareable',
  'shared-recipe-not-found',
  'extra-name-empty',
  'import-not-json',
  'import-not-recognized',
  'import-too-recent',
  'file-unreadable',
  'sync-offline',
  'sync-permission-denied',
  'sync-quota-exceeded',
  'sync-pending-writes',
  'sync-failed',
] as const;

export type AppErrorCode = (typeof APP_ERROR_CODES)[number];

export type AppError = { code: AppErrorCode; detail?: string };

export type Failure = { ok: false; error: AppError };

export type Result<T> = { ok: true; value: T } | Failure;

export const ok = <T>(value: T): Result<T> => ({ ok: true, value });

export const fail = (code: AppErrorCode, detail?: string): Failure => ({
  ok: false,
  error: detail === undefined ? { code } : { code, detail },
});
