import { useDeferredValue, useMemo } from 'react';
import { IngredientBook } from '@/core/nutrition/IngredientBook';
import type { IngredientSheet, NutritionSummary } from '@/core/nutrition/interface';
import { NutritionTable } from '@/core/nutrition/NutritionTable';
import { RecipeNutrition } from '@/core/nutrition/RecipeNutrition';
import type { Recipe } from '@/core/recettes/model';

const TABLE = new NutritionTable();

const BOOK = new IngredientBook(TABLE);

export const useRecipeNutrition = (recipe: Recipe): NutritionSummary =>
  useMemo(() => new RecipeNutrition(recipe, TABLE).summary, [recipe]);

export const useIngredientBook = (text: string): IngredientSheet[] => {
  const searched = useDeferredValue(text);
  return useMemo(() => BOOK.search(searched), [searched]);
};
