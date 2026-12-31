import { fail, ok, type Result } from '@/core/shared/errors';
import type { KitchenReaderInterface } from './interface';

export const currentHouseholdId = (store: KitchenReaderInterface): Result<string> => {
  const { household } = store.getSnapshot();
  return household ? ok(household.id) : fail('household-not-ready');
};
