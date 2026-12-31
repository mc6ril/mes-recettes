import { useState } from 'react';
import type { Recipe } from '@/core/domain/recipe/model';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useReport } from '@/hooks/app/useReport';
import { shoppingToggledLabel } from '@/ui/labels/shopping';
import { withdrawnLabel } from '@/ui/labels/week';
import { t } from '@/ui/locales/t';

/** Portions affichées ; une recette dans les courses ou la semaine garde les mêmes portions partout. */
export const useServings = (recipe: Recipe) => {
  const { shopping, week } = useContainer();
  const report = useReport();
  const kitchen = useKitchen();
  const selected = kitchen.shopping.selection.find(({ recipeId }) => recipeId === recipe.id);
  const planned = kitchen.week?.find(({ recipeId }) => recipeId === recipe.id);
  const [local, setLocal] = useState(recipe.servings ?? 1);
  const servings = selected?.servings ?? planned?.servings ?? local;

  const setServings = (next: number) => {
    setLocal(next);
    if (selected) {
      report(shopping.select(recipe.id, next));
    } else if (planned) {
      report(week.keep(recipe.id, next));
    }
  };

  const toggleShopping = () => {
    if (selected) {
      report(shopping.unselect(recipe.id), shoppingToggledLabel(false));
    } else {
      report(shopping.select(recipe.id, servings), shoppingToggledLabel(true));
    }
  };

  const toggleWeek = () => {
    if (planned) {
      report(week.withdraw(recipe.id), withdrawnLabel(selected !== undefined));
    } else {
      report(week.keep(recipe.id, servings), t('week.added'));
    }
  };

  return {
    servings,
    setServings,
    inShopping: selected !== undefined,
    toggleShopping,
    inWeek: planned !== undefined,
    toggleWeek,
  };
};
