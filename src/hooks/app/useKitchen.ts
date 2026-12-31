import { useSyncExternalStore } from 'react';
import type { Household } from '@/core/domain/household/model';
import type { Recipe } from '@/core/domain/recipe/model';
import type { KitchenState } from '@/core/store/KitchenStore';
import { useContainer } from './useContainer';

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
