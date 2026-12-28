import { useDeferredValue, useMemo, useState } from 'react';
import { HighProtein } from '@/core/nutrition/HighProtein';
import { IngredientBook } from '@/core/nutrition/IngredientBook';
import type { Benchmark, IngredientSheet, NutritionSummary } from '@/core/nutrition/interface';
import { NutritionTable } from '@/core/nutrition/NutritionTable';
import { RecipeNutrition } from '@/core/nutrition/RecipeNutrition';
import type { RecipeForm } from '@/core/recettes/form';
import type { Recipe } from '@/core/recettes/model';
import { RecipeDraft } from '@/core/recettes/RecipeDraft';

const TABLE = new NutritionTable();

export const HIGH_PROTEIN = new HighProtein(TABLE);

const BOOK = new IngredientBook(TABLE);

export const useRecipeNutrition = (recipe: Recipe): NutritionSummary =>
  useMemo(() => new RecipeNutrition(recipe, TABLE).summary, [recipe]);

type DraftNutrition = { summary: NutritionSummary; before: Benchmark[] };

/** Apports de la recette en cours de saisie, et repères de la version enregistrée. */
export const useDraftNutrition = (form: RecipeForm, existing: Recipe | null): DraftNutrition => {
  const [before] = useState(() => {
    const saved = existing && new RecipeNutrition(existing, TABLE).summary;
    return saved?.status === 'ready' ? saved.benchmarks : [];
  });
  const typed = useDeferredValue(form);
  const summary = useMemo(
    () => new RecipeNutrition(new RecipeDraft(typed, existing).dish, TABLE).summary,
    [typed, existing],
  );
  return { summary, before };
};

export const useIngredientBook = (text: string): IngredientSheet[] => {
  const searched = useDeferredValue(text);
  return useMemo(() => BOOK.search(searched), [searched]);
};
