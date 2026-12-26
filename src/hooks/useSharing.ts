import { BaseCandidates } from '@/core/base/BaseCandidates';
import type { Recipe } from '@/core/recettes/model';
import { useContainer } from './useContainer';
import { useKitchen } from './useKitchen';
import { useRecipeOrigins } from './useRecipeOrigins';
import { useReport } from './useReport';

export const useSharing = ({ id }: Recipe) => {
  const { recipes } = useContainer();
  const { ownIds } = useKitchen();
  const origins = useRecipeOrigins();
  const report = useReport();
  const followed = origins.original(id) !== null;
  return {
    followed,
    copied: followed && ownIds.includes(id),
    revert: () => report(recipes.revert(id), 'Recette d’origine rétablie'),
  };
};

export const useShareable = (existing: Recipe | null): boolean => {
  const kitchen = useKitchen();
  return existing === null || new BaseCandidates(kitchen).recipes.some(({ id }) => id === existing.id);
};
