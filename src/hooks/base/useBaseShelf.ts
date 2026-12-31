import { useDeferredValue, useMemo } from 'react';
import { BaseCandidates } from '@/core/domain/base/BaseCandidates';
import type { Recipe } from '@/core/domain/recipe/model';
import { filterRecipes, NO_FILTERS } from '@/core/domain/recipe-search/filters';
import { BY_TITLE, sortRecipes } from '@/core/domain/recipe-search/sort';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useLanguage } from '@/hooks/app/useLanguage';
import { useReport } from '@/hooks/app/useReport';
import { HIGH_PROTEIN } from '@/hooks/nutrition/useNutrition';
import { t } from '@/ui/locales/t';

const useSearch = (recipes: Recipe[], text: string): Recipe[] => {
  const searched = useDeferredValue(text);
  const { compare } = useLanguage();
  return useMemo(
    () =>
      sortRecipes(
        filterRecipes(recipes, { ...NO_FILTERS, text: searched }, 1, HIGH_PROTEIN),
        BY_TITLE,
        compare,
      ),
    [recipes, searched, compare],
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
    withdraw: async (recipeId: string) => report(await useCases.withdraw(recipeId), t('commonBook.removed')),
  };
};

export const useBaseCandidates = (text: string) => {
  const { base: useCases } = useContainer();
  const { recipes, base, ownIds } = useKitchen();
  const report = useReport();
  const candidates = useMemo(
    () => new BaseCandidates({ recipes, base, ownIds }).recipes,
    [recipes, base, ownIds],
  );
  return {
    total: candidates.length,
    visible: useSearch(candidates, text),
    add: async (recipeId: string) => report(await useCases.add(recipeId), t('commonBook.added')),
  };
};
