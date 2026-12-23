import type { RecipeFile } from './importRecipes';
import type { Recipe } from './model';

export type ImportPlan = { added: Recipe[]; updated: Recipe[]; skipped: number };

/** Firestore ne garde pas l'ordre des champs : on compare les contenus, pas les textes. */
const same = (a: unknown, b: unknown): boolean => {
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) {
    return a === b;
  }
  const [left, right] = [Object.entries(a), Object.entries(b)];
  return (
    left.length === right.length &&
    left.every(([key, value]) => key in b && same(value, (b as Record<string, unknown>)[key]))
  );
};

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
    if (replace && !same(current, next)) {
      plan.updated.push(next);
    } else {
      plan.skipped += 1;
    }
  }
  return plan;
};
