import type { Ingredient } from '@/core/domain/ingredients/model';
import type { Balance, Meal, Recipe } from '@/core/domain/recipe/model';
import type { Removal } from '@/core/domain/recipe-book/interface';
import { scale } from '@/core/shared/quantity';
import { LANGUAGE, t } from '@/ui/locales/t';
import { cookedLabel, hasDay } from './dates';
import { rangeLabel } from './quantity';

export const MEALS: Meal[] = ['dejeuner', 'diner', 'entree'];

export const BALANCES: Balance[] = ['equilibre', 'plaisir', 'mixte'];

const EITHER = new Intl.ListFormat(LANGUAGE, { type: 'disjunction' });

export const mealsLabel = (meals: Meal[]): string =>
  EITHER.format(meals.map((meal) => t(`recipe.mealNames.${meal}`)));

/** « personnes » devient « personne » au singulier ; les autres unités de la fiche restent telles quelles. */
export const servingsLabel = (servings: number, unit: string): string =>
  servings < 2 && unit.endsWith('s') ? unit.slice(0, -1) : unit;

export const quantityLabel = (line: Ingredient, servings: number, base: number | null): string =>
  rangeLabel(scale(line.quantity, servings, base), scale(line.quantityMax, servings, base), line.unit);

export const lastCookedLabel = ({ lastCooked, cookedOn }: Recipe): string => {
  if (!lastCooked) {
    return t('recipe.neverCooked');
  }
  const date = cookedLabel(lastCooked);
  const times = cookedOn.length;
  if (hasDay(lastCooked)) {
    return times > 1 ? t('recipe.lastCookedDayTimes', { date, times }) : t('recipe.lastCookedDay', { date });
  }
  return times > 1
    ? t('recipe.lastCookedMonthTimes', { date, times })
    : t('recipe.lastCookedMonth', { date });
};

type RemovalLabels = { action: string; title: string; text: string };

export const removalLabels = (removal: Removal, title: string): RemovalLabels => {
  const labels: Record<Removal, RemovalLabels> = {
    remove: {
      action: t('recipeActions.remove'),
      title: t('recipeActions.removeTitle'),
      text: t('recipeActions.removeText', { title }),
    },
    hide: {
      action: t('recipeActions.hide'),
      title: t('recipeActions.hideTitle'),
      text: t('recipeActions.hideText', { title }),
    },
    revert: {
      action: t('recipeActions.revert'),
      title: t('recipeActions.revertTitle'),
      text: t('recipeActions.revertText'),
    },
  };
  return labels[removal];
};

export const withdrawalLabel = (title: string, owned: boolean): string =>
  owned ? t('commonBook.removeOwnedText', { title }) : t('commonBook.removeText', { title });

export const foundLabel = (count: number, total: number): string =>
  count === total ? t('recipes.count', { count }) : t('recipes.countOfTotal', { count, total });
