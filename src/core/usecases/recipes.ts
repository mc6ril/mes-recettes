import { type AuthUser, userLabel } from '../auth/model';
import type { ShoppingRepositoryInterface } from '../courses/interface';
import { RecipeHistory } from '../historique/RecipeHistory';
import { exportRecipes } from '../recettes/exportRecipes';
import { fromForm, type RecipeForm } from '../recettes/form';
import { parseRecipeFile } from '../recettes/importRecipes';
import type { RecipeRepositoryInterface } from '../recettes/interface';
import { planImport } from '../recettes/planImport';
import { fail, ok, type Result } from '../shared/errors';
import type { FileDownloadInterface } from '../shared/ports';
import { dayKey } from '../shared/time';
import { VariantPlan } from '../variantes/VariantPlan';
import { currentHouseholdId, type KitchenReader } from './context';

type RecipePorts = {
  store: KitchenReader;
  recipes: RecipeRepositoryInterface;
  shopping: ShoppingRepositoryInterface;
  download: FileDownloadInterface;
  currentUser: () => AuthUser | null;
  now: () => Date;
};

export type ImportReport = { added: number; updated: number; skipped: number };

export const createRecipeUseCases = ({
  store,
  recipes,
  shopping,
  download,
  currentUser,
  now,
}: RecipePorts) => ({
  /** Crée la recette, ou modifie celle d'identifiant `recipeId` ; renvoie son identifiant. */
  save: (form: RecipeForm, recipeId: string | null): Result<string> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    const { recipes: known, base, hiddenIds } = store.getSnapshot();
    const existing = known.find(({ id }) => id === recipeId) ?? null;
    const recipe = fromForm(form, {
      existing,
      takenIds: [...[...known, ...base].map(({ id }) => id), ...hiddenIds],
    });
    if (!recipe.ok) {
      return recipe;
    }
    const user = currentUser();
    const signed = new RecipeHistory(existing, recipe.value).signed({
      at: now().toISOString(),
      by: user ? userLabel(user) : 'Moi',
    });
    const saved = recipes.save(householdId.value, signed);
    return saved.ok ? ok(recipe.value.id) : saved;
  },

  remove: (recipeId: string): Result<void> => {
    const householdId = currentHouseholdId(store);
    if (!householdId.ok) {
      return householdId;
    }
    const { base, shopping: courses } = store.getSnapshot();
    const removed = base.some(({ id }) => id === recipeId)
      ? recipes.hide(householdId.value, recipeId)
      : recipes.remove(householdId.value, recipeId);
    const selected = courses.selection.some((choice) => choice.recipeId === recipeId);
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
    const known = store.getSnapshot().recipes;
    const { added, updated, skipped } =
      'proposals' in file.value
        ? new VariantPlan(file.value, known, now().toISOString()).plan
        : planImport(file.value, known, replace);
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
