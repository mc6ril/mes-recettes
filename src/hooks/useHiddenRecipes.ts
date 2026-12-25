import { useContainer } from './useContainer';
import { useKitchen } from './useKitchen';
import { useReport } from './useReport';

export const useHiddenRecipes = () => {
  const { recipes } = useContainer();
  const { base, hiddenIds } = useKitchen();
  const report = useReport();
  return {
    hidden: base
      .filter(({ id }) => hiddenIds.includes(id))
      .sort((a, b) => a.title.localeCompare(b.title, 'fr')),
    show: (recipeId: string) => report(recipes.show(recipeId), 'Recette affichée de nouveau'),
  };
};
