import { useMemo, useSyncExternalStore } from 'react';
import type { ShoppingList } from '@/core/courses/model';
import { buildShoppingList } from '@/core/courses/shoppingList';
import type { Household } from '@/core/foyer/model';
import type { Recipe } from '@/core/recettes/model';
import type { KitchenState } from '@/core/store/KitchenStore';
import { useContainer } from '@/hooks/app/useContainer';

export const useKitchen = (): KitchenState => {
  const { kitchen } = useContainer();
  return useSyncExternalStore(kitchen.subscribe, kitchen.getSnapshot);
};

export const useHousehold = (): Household => {
  const { household } = useKitchen();
  if (!household) {
    throw new Error('Foyer non chargé');
  }
  return household;
};

export const useRecipe = (id: string | undefined): Recipe | null =>
  useKitchen().recipes.find((recipe) => recipe.id === id) ?? null;

export const useShoppingList = (): ShoppingList => {
  const { recipes, shopping } = useKitchen();
  return useMemo(() => buildShoppingList({ recipes, ...shopping }), [recipes, shopping]);
};
