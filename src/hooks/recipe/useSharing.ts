import { BaseCandidates } from '@/core/domain/base/BaseCandidates';
import type { Recipe } from '@/core/domain/recipe/model';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useReport } from '@/hooks/app/useReport';
import { t } from '@/ui/locales/t';
import { useRecipeOrigins } from './useRecipeOrigins';

export const useSharing = ({ id }: Recipe) => {
  const { recipes } = useContainer();
  const { ownIds } = useKitchen();
  const origins = useRecipeOrigins();
  const report = useReport();
  const followed = origins.original(id) !== null;
  return {
    followed,
    copied: followed && ownIds.includes(id),
    revert: () => report(recipes.revert(id), t('recipeActions.reverted')),
  };
};

export const useShareable = (existing: Recipe | null): boolean => {
  const kitchen = useKitchen();
  return existing === null || new BaseCandidates(kitchen).recipes.some(({ id }) => id === existing.id);
};
