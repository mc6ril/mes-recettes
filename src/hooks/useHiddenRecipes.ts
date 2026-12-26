import { useContainer } from './useContainer';
import { useKitchen } from './useKitchen';
import { useRecipeOrigins } from './useRecipeOrigins';
import { useReport } from './useReport';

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
