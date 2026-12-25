import type { Recipe } from '@/core/recettes/model';
import { useContainer } from './useContainer';
import { useKitchen } from './useKitchen';
import { useReport } from './useReport';

export const useSharing = ({ id }: Recipe) => {
  const { base, recipes } = useContainer();
  const { admin, base: baseRecipes, ownIds } = useKitchen();
  const report = useReport();
  const inBase = baseRecipes.some((recipe) => recipe.id === id);
  return {
    admin,
    inBase,
    copied: inBase && ownIds.includes(id),
    revert: () => report(recipes.revert(id), 'Recette d’origine rétablie'),
    publish: async () => report(await base.publish(id), 'Publiée dans la base commune'),
    withdraw: async () => report(await base.withdraw(id), 'Retirée de la base commune'),
  };
};
