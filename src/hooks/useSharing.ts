import type { Recipe } from '@/core/recettes/model';
import { useContainer } from './useContainer';
import { useKitchen } from './useKitchen';
import { useReport } from './useReport';

export const useSharing = ({ id }: Recipe) => {
  const { base } = useContainer();
  const { admin, base: baseRecipes } = useKitchen();
  const report = useReport();
  return {
    admin,
    inBase: baseRecipes.some((recipe) => recipe.id === id),
    publish: async () => report(await base.publish(id), 'Publiée dans la base commune'),
    withdraw: async () => report(await base.withdraw(id), 'Retirée de la base commune'),
  };
};
