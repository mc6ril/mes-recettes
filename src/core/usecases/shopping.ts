import type { ShoppingRepositoryInterface } from '../courses/interface';
import type { ShoppingItem } from '../courses/model';
import { fail, type Result } from '../shared/errors';
import { squeeze } from '../shared/text';
import { currentHouseholdId, type KitchenReader } from './context';

type ShoppingPorts = { store: KitchenReader; shopping: ShoppingRepositoryInterface; newId: () => string };

export const createShoppingUseCases = ({ store, shopping, newId }: ShoppingPorts) => ({
  /** Ajoute la recette ou change ses portions ; null reprend celles de la fiche. */
  select: (recipeId: string, servings: number | null): Result<void> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    const recipe = store.getSnapshot().recipes.find(({ id }) => id === recipeId);
    return shopping.select(householdId.value, { recipeId, servings: servings ?? recipe?.servings ?? 1 });
  },

  unselect: (recipeId: string): Result<void> => {
    const householdId = currentHouseholdId(store);
    return householdId.ok ? shopping.unselect(householdId.value, recipeId) : householdId;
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
    { key, label, checked }: Pick<ShoppingItem, 'key' | 'label' | 'checked'>,
    userId: string,
  ): Result<void> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    return checked
      ? shopping.uncheck(householdId.value, key)
      : shopping.check(householdId.value, { key, signature: label, by: userId });
  },

  finish: (): Result<void> => {
    const householdId = currentHouseholdId(store);
    return householdId.ok ? shopping.clear(householdId.value, store.getSnapshot().shopping) : householdId;
  },
});

export type ShoppingUseCases = ReturnType<typeof createShoppingUseCases>;
