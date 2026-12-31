import { fail, ok, type Result } from '@/core/shared/errors';
import type { KitchenState } from '@/core/store/KitchenStore';

/** Lecture seule du magasin, pour les cas d'usage. */
export type KitchenReader = { getSnapshot: () => KitchenState };

export const currentHouseholdId = (store: KitchenReader): Result<string> => {
  const { household } = store.getSnapshot();
  return household ? ok(household.id) : fail('household-not-ready');
};
