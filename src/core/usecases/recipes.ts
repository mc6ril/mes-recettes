import type { ShoppingRepositoryInterface } from '../courses/interface';
import { fromForm, type RecipeForm } from '../recettes/form';
import { parseRecipeFile } from '../recettes/importRecipes';
import type { RecipeRepositoryInterface } from '../recettes/interface';
import { ok, type Result } from '../shared/errors';
import { dayKey } from '../shared/time';
import { currentHouseholdId, type KitchenReader } from './context';

type RecipePorts = {
  store: KitchenReader;
  recipes: RecipeRepositoryInterface;
  shopping: ShoppingRepositoryInterface;
  now: () => Date;
};

export type ImportReport = { added: number; skipped: number };

export const createRecipeUseCases = ({ store, recipes, shopping, now }: RecipePorts) => ({
  /** Crée la recette, ou modifie celle d'identifiant `recipeId` ; renvoie son identifiant. */
  save: (form: RecipeForm, recipeId: string | null): Result<string> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    const known = store.getSnapshot().recipes;
    const recipe = fromForm(form, {
      existing: known.find(({ id }) => id === recipeId) ?? null,
      takenIds: known.map(({ id }) => id),
    });
    if (!recipe.ok) {
      return recipe;
    }
    const saved = recipes.save(householdId.value, recipe.value);
    return saved.ok ? ok(recipe.value.id) : saved;
  },

  remove: (recipeId: string): Result<void> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    const removed = recipes.remove(householdId.value, recipeId);
    const selected = store.getSnapshot().shopping.selection.some((choice) => choice.recipeId === recipeId);
    return removed.ok && selected ? shopping.unselect(householdId.value, recipeId) : removed;
  },

  setFreeNote: (recipeId: string, text: string): Result<void> => {
    const householdId = currentHouseholdId(store);
    return householdId.ok ? recipes.setFreeNote(householdId.value, recipeId, text.trim()) : householdId;
  },

  markCooked: (recipeId: string): Result<void> => {
    const householdId = currentHouseholdId(store);
    return householdId.ok ? recipes.addCooked(householdId.value, recipeId, dayKey(now())) : householdId;
  },

  /** Une recette déjà présente n'est pas remplacée : elle a pu être modifiée depuis. */
  importFile: async (
    text: string,
    onProgress: (done: number, total: number) => void,
  ): Promise<Result<ImportReport>> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    const parsed = parseRecipeFile(text);
    if (!parsed.ok) {
      return parsed;
    }
    const known = new Set(store.getSnapshot().recipes.map(({ id }) => id));
    const missing = parsed.value.filter(({ id }) => !known.has(id));
    const saved = await recipes.saveAll(householdId.value, missing, (done) =>
      onProgress(done, missing.length),
    );
    return saved.ok ? ok({ added: missing.length, skipped: parsed.value.length - missing.length }) : saved;
  },
});

export type RecipeUseCases = ReturnType<typeof createRecipeUseCases>;
