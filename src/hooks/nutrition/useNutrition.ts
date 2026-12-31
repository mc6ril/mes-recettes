import { useDeferredValue, useMemo, useState } from 'react';
import { HighProtein } from '@/core/domain/nutrition/HighProtein';
import { IngredientBook } from '@/core/domain/nutrition/IngredientBook';
import type { Benchmark, IngredientSheet, NutritionSummary } from '@/core/domain/nutrition/interface';
import { NutritionTable } from '@/core/domain/nutrition/NutritionTable';
import { RecipeNutrition } from '@/core/domain/nutrition/RecipeNutrition';
import type { Recipe } from '@/core/domain/recipe/model';
import type { RecipeForm } from '@/core/use-cases/recipe/form/model';
import { RecipeDraft } from '@/core/use-cases/recipe/form/RecipeDraft';
import { useLanguage } from '@/hooks/app/useLanguage';

const TABLE = new NutritionTable();

export const HIGH_PROTEIN = new HighProtein(TABLE);

export const useRecipeNutrition = (recipe: Recipe): NutritionSummary =>
  useMemo(() => new RecipeNutrition(recipe, TABLE).summary, [recipe]);

type DraftNutrition = { summary: NutritionSummary; before: Benchmark[] };

/** Apports de la recette en cours de saisie, et repères de la version enregistrée. */
export const useDraftNutrition = (form: RecipeForm, existing: Recipe | null): DraftNutrition => {
  const language = useLanguage();
  const [before] = useState(() => {
    const saved = existing && new RecipeNutrition(existing, TABLE).summary;
    return saved?.status === 'ready' ? saved.benchmarks : [];
  });
  const typed = useDeferredValue(form);
  const summary = useMemo(
    () => new RecipeNutrition(new RecipeDraft(typed, existing, language).dish, TABLE).summary,
    [typed, existing, language],
  );
  return { summary, before };
};

export const useIngredientBook = (text: string): IngredientSheet[] => {
  const { catalogue } = useLanguage();
  const searched = useDeferredValue(text);
  const book = useMemo(() => new IngredientBook(TABLE, catalogue), [catalogue]);
  return useMemo(() => book.search(searched), [book, searched]);
};
