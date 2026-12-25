import type { Recipe } from '@/core/recettes/model';
import { useContainer } from './useContainer';
import { useKitchen } from './useKitchen';
import { useReport } from './useReport';

export const useSharing = ({ id }: Recipe) => {
  const { recipes } = useContainer();
  const { base, ownIds } = useKitchen();
  const report = useReport();
  const inBase = base.some((recipe) => recipe.id === id);
  return {
    inBase,
    copied: inBase && ownIds.includes(id),
    revert: () => report(recipes.revert(id), 'Recette d’origine rétablie'),
  };
};
