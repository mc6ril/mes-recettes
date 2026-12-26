import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useReport } from '@/hooks/app/useReport';
import { useRecipeOrigins } from '@/hooks/recipe/useRecipeOrigins';

export const useHiddenRecipes = () => {
  const { recipes } = useContainer();
  const { hiddenIds } = useKitchen();
  const origins = useRecipeOrigins();
  const report = useReport();
  return {
    hidden: hiddenIds
      .flatMap((id) => origins.original(id) ?? [])
      .sort((a, b) => a.title.localeCompare(b.title, 'fr')),
    show: (recipeId: string) => report(recipes.show(recipeId), 'Recette affichée de nouveau'),
  };
};
