import type { Recipe } from '@/core/domain/recipe/model';
import { sameContent } from '@/core/shared/sameContent';
import type { ImportPlan, RecipeFile } from './interface';

/**
 * Recettes à écrire. Une sauvegarde remplace toute la recette ; une fiche Word, qui ignore vos notes et
 * vos modifications, n'en corrige que le titre.
 */
export const planImport = (file: RecipeFile, known: Recipe[], replace: boolean): ImportPlan => {
  const knownById = new Map(known.map((recipe) => [recipe.id, recipe]));
  const plan: ImportPlan = { added: [], updated: [], skipped: 0 };
  for (const recipe of file.recipes) {
    const current = knownById.get(recipe.id);
    if (!current) {
      plan.added.push(recipe);
      continue;
    }
    const next = file.complete ? recipe : { ...current, title: recipe.title };
    if (replace && !sameContent(current, next)) {
      plan.updated.push(next);
    } else {
      plan.skipped += 1;
    }
  }
  return plan;
};
