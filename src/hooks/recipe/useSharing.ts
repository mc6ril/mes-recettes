import { useNavigate } from 'react-router';
import { BaseCandidates } from '@/core/domain/base/BaseCandidates';
import type { Recipe } from '@/core/domain/recipe/model';
import type { Removal } from '@/core/domain/recipe-book/interface';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useReport } from '@/hooks/app/useReport';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';
import { useRecipeOrigins } from './useRecipeOrigins';

/** Ce que le foyer peut faire pour écarter cette recette. */
export const useRemoval = ({ id }: Recipe) => {
  const { recipes } = useContainer();
  const origins = useRecipeOrigins();
  const report = useReport();
  const navigate = useNavigate();
  const leave = (message: string) => {
    if (report(recipes.remove(id), message)) {
      navigate(paths.recipes, { replace: true });
    }
  };
  const actions: Record<Removal, () => void> = {
    remove: () => leave(t('recipeActions.removed')),
    hide: () => leave(t('recipeActions.hidden')),
    revert: () => report(recipes.revert(id), t('recipeActions.reverted')),
  };
  const kind = origins.removal(id);
  return { kind, apply: actions[kind] };
};

export const useShareable = (existing: Recipe | null): boolean => {
  const kitchen = useKitchen();
  return existing === null || new BaseCandidates(kitchen).recipes.some(({ id }) => id === existing.id);
};
