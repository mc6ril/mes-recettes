import { useMemo } from 'react';
import { RecipeOrigins } from '@/core/domain/recipe-book/RecipeOrigins';
import { useKitchen } from '@/hooks/app/useKitchen';

export const useRecipeOrigins = (): RecipeOrigins => {
  const { recipes, base, ownIds, friendRecipes } = useKitchen();
  return useMemo(
    () => new RecipeOrigins({ recipes, base, ownIds, friendRecipes }),
    [recipes, base, ownIds, friendRecipes],
  );
};
