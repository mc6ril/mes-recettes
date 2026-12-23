import { useState } from 'react';
import type { Recipe } from '@/core/recettes/model';
import { SHOPPING_MESSAGES } from '@/ui/labels/shopping';
import { useContainer } from './useContainer';
import { useKitchen } from './useKitchen';
import { useReport } from './useReport';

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
      report(shopping.unselect(recipe.id), SHOPPING_MESSAGES.removed);
    } else {
      report(shopping.select(recipe.id, servings), SHOPPING_MESSAGES.added);
    }
  };

  return { servings, setServings, inShopping: selected !== undefined, toggleShopping };
};
