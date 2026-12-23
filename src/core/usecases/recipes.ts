import type { ShoppingRepositoryInterface } from '../courses/interface';
import { exportRecipes } from '../recettes/exportRecipes';
import { fromForm, type RecipeForm } from '../recettes/form';
import { parseRecipeFile } from '../recettes/importRecipes';
import type { RecipeRepositoryInterface } from '../recettes/interface';
import { planImport } from '../recettes/planImport';
import { fail, ok, type Result } from '../shared/errors';
import type { FileDownloadInterface } from '../shared/ports';
import { dayKey } from '../shared/time';
import { currentHouseholdId, type KitchenReader } from './context';

type RecipePorts = {
  store: KitchenReader;
  recipes: RecipeRepositoryInterface;
  shopping: ShoppingRepositoryInterface;
  download: FileDownloadInterface;
  now: () => Date;
};

export type ImportReport = { added: number; updated: number; skipped: number };

export const createRecipeUseCases = ({ store, recipes, shopping, download, now }: RecipePorts) => ({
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

  /** Sans `replace`, une recette déjà présente reste telle quelle : elle a pu être modifiée depuis. */
  importFile: async (
    text: string,
    { replace }: { replace: boolean },
    onProgress: (done: number, total: number) => void,
  ): Promise<Result<ImportReport>> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    const file = parseRecipeFile(text);
    if (!file.ok) {
      return file;
    }
    const { added, updated, skipped } = planImport(file.value, store.getSnapshot().recipes, replace);
    const changed = [...added, ...updated];
    const saved = await recipes.saveAll(householdId.value, changed, (done) =>
      onProgress(done, changed.length),
    );
    return saved.ok ? ok({ added: added.length, updated: updated.length, skipped }) : saved;
  },

  /** Télécharge toutes les recettes du foyer ; renvoie leur nombre. */
  exportFile: (): Result<number> => {
    const { status, recipes: known } = store.getSnapshot();
    if (status !== 'ready') {
      return fail('household-not-ready');
    }
    const date = now();
    download.save({ name: `mes-recettes-${dayKey(date)}.json`, content: exportRecipes(known, date) });
    return ok(known.length);
  },
});

export type RecipeUseCases = ReturnType<typeof createRecipeUseCases>;
