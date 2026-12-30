import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useLanguage } from '@/hooks/app/useLanguage';
import { useReport } from '@/hooks/app/useReport';
import { useRecipeOrigins } from '@/hooks/recipe/useRecipeOrigins';
import { t } from '@/ui/locales/t';

export const useHiddenRecipes = () => {
  const { recipes } = useContainer();
  const { compare } = useLanguage();
  const { hiddenIds } = useKitchen();
  const origins = useRecipeOrigins();
  const report = useReport();
  return {
    hidden: hiddenIds.flatMap((id) => origins.original(id) ?? []).sort((a, b) => compare(a.title, b.title)),
    show: (recipeId: string) => report(recipes.show(recipeId), t('household.hidden.shown')),
  };
};
