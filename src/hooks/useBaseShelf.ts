import { useDeferredValue, useMemo } from 'react';
import { BaseCandidates } from '@/core/base/BaseCandidates';
import { filterRecipes, NO_FILTERS, sortRecipes } from '@/core/recettes/filters';
import type { Recipe } from '@/core/recettes/model';
import { useContainer } from './useContainer';
import { useKitchen } from './useKitchen';
import { useReport } from './useReport';

const useSearch = (recipes: Recipe[], text: string): Recipe[] => {
  const searched = useDeferredValue(text);
  return useMemo(
    () => sortRecipes(filterRecipes(recipes, { ...NO_FILTERS, text: searched }, 1), 'title'),
    [recipes, searched],
  );
};

export const useBaseShelf = (text: string) => {
  const { base: useCases } = useContainer();
  const { base, ownIds } = useKitchen();
  const report = useReport();
  return {
    total: base.length,
    visible: useSearch(base, text),
    isOwned: (recipeId: string) => ownIds.includes(recipeId),
    withdraw: async (recipeId: string) =>
      report(await useCases.withdraw(recipeId), 'Retirée de la base commune'),
  };
};

export const useBaseCandidates = (text: string) => {
  const { base: useCases } = useContainer();
  const { recipes, base, ownIds, hiddenIds } = useKitchen();
  const report = useReport();
  const candidates = useMemo(
    () => new BaseCandidates({ recipes, base, ownIds, hiddenIds }).recipes,
    [recipes, base, ownIds, hiddenIds],
  );
  return {
    total: candidates.length,
    visible: useSearch(candidates, text),
    add: async (recipeId: string) => report(await useCases.add(recipeId), 'Ajoutée à la base commune'),
  };
};
