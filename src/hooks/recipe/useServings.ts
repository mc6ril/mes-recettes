import { useState } from 'react';
import type { Recipe } from '@/core/recettes/model';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useReport } from '@/hooks/app/useReport';
import { shoppingToggledLabel } from '@/ui/labels/shopping';

/** Portions affichées ; une recette déjà dans les courses garde les mêmes portions des deux côtés. */
export const useServings = (recipe: Recipe) => {
  const { shopping } = useContainer();
  const report = useReport();
  const selected = useKitchen().shopping.selection.find(({ recipeId }) => recipeId === recipe.id);
  const [local, setLocal] = useState(recipe.servings ?? 1);
  const servings = selected?.servings ?? local;

  const setServings = (next: number) => {
    setLocal(next);
    if (selected) {
      report(shopping.select(recipe.id, next));
    }
  };

  const toggleShopping = () => {
    if (selected) {
      report(shopping.unselect(recipe.id), shoppingToggledLabel(false));
    } else {
      report(shopping.select(recipe.id, servings), shoppingToggledLabel(true));
    }
  };

  return { servings, setServings, inShopping: selected !== undefined, toggleShopping };
};
