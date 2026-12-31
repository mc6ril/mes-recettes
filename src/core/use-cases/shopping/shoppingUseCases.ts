import type { ShoppingRepositoryInterface } from '@/core/domain/shopping/interface';
import type { ShoppingItem } from '@/core/domain/shopping/model';
import { fail, type Result } from '@/core/shared/errors';
import { squeeze } from '@/core/shared/text';
import { currentHouseholdId } from '@/core/store/currentHouseholdId';
import type { KitchenReaderInterface } from '@/core/store/interface';
import type { WeekUseCasesInterface } from '@/core/use-cases/week/interface';

type ShoppingPorts = {
  store: KitchenReaderInterface;
  shopping: ShoppingRepositoryInterface;
  week: Pick<WeekUseCasesInterface, 'keep' | 'releaseUnplaced'>;
  newId: () => string;
};

export const createShoppingUseCases = ({ store, shopping, week, newId }: ShoppingPorts) => ({
  /** Ajoute la recette ou change ses portions ; null reprend celles de la semaine, sinon de la fiche. */
  select: (recipeId: string, servings: number | null): Result<void> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    const { recipes, week: known } = store.getSnapshot();
    const chosen =
      servings ??
      known?.find((planned) => planned.recipeId === recipeId)?.servings ??
      recipes.find(({ id }) => id === recipeId)?.servings ??
      1;
    const selected = shopping.select(householdId.value, { recipeId, servings: chosen });
    return selected.ok ? week.keep(recipeId, chosen) : selected;
  },

  unselect: (recipeId: string): Result<void> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    const unselected = shopping.unselect(householdId.value, recipeId);
    return unselected.ok ? week.releaseUnplaced(recipeId) : unselected;
  },

  addExtra: (text: string): Result<void> => {
    const name = squeeze(text);
    if (!name) {
      return fail('extra-name-empty');
    }
    const householdId = currentHouseholdId(store);
    return householdId.ok ? shopping.addExtra(householdId.value, { id: newId(), name }) : householdId;
  },

  removeExtra: (extraId: string): Result<void> => {
    const householdId = currentHouseholdId(store);
    return householdId.ok ? shopping.removeExtra(householdId.value, extraId) : householdId;
  },

  toggle: (
    { key, signature, checked }: Pick<ShoppingItem, 'key' | 'signature' | 'checked'>,
    userId: string,
  ): Result<void> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    return checked
      ? shopping.uncheck(householdId.value, key)
      : shopping.check(householdId.value, { key, signature, by: userId });
  },

  finish: (): Result<void> => {
    const householdId = currentHouseholdId(store);
    return householdId.ok ? shopping.clear(householdId.value, store.getSnapshot().shopping) : householdId;
  },
});

export type ShoppingUseCases = ReturnType<typeof createShoppingUseCases>;
