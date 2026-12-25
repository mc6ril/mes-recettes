import { BaseMatch } from '../base/BaseMatch';
import { BasePublication } from '../base/BasePublication';
import type { BaseRepositoryInterface } from '../base/interface';
import { fromForm, type RecipeForm } from '../recettes/form';
import { parseRecipeFile } from '../recettes/importRecipes';
import { planImport } from '../recettes/planImport';
import { fail, ok, type Result } from '../shared/errors';
import type { KitchenReader } from './context';
import type { ImportReport } from './recipes';

type BasePorts = { store: KitchenReader; base: BaseRepositoryInterface };

export const createBaseUseCases = ({ store, base }: BasePorts) => ({
  add: async (recipeId: string): Promise<Result<void>> => {
    const { recipes, base: shared } = store.getSnapshot();
    if (shared.some(({ id }) => id === recipeId)) {
      return fail('recipe-already-shared');
    }
    const recipe = recipes.find(({ id }) => id === recipeId);
    return recipe ? base.publish([new BasePublication(recipe).recipe], () => {}) : fail('recipe-not-found');
  },

  save: async (form: RecipeForm, recipeId: string): Promise<Result<void>> => {
    const { base: shared } = store.getSnapshot();
    const existing = shared.find(({ id }) => id === recipeId);
    if (!existing) {
      return fail('recipe-not-found');
    }
    const typed = fromForm(form, { existing, suffix: '' });
    if (!typed.ok) {
      return typed;
    }
    const { recipe } = new BasePublication(typed.value);
    return new BaseMatch(shared).matches(recipe) ? ok(undefined) : base.publish([recipe], () => {});
  },

  withdraw: (recipeId: string): Promise<Result<void>> => base.withdraw(recipeId),

  importFile: async (
    text: string,
    onProgress: (done: number, total: number) => void,
  ): Promise<Result<ImportReport>> => {
    const file = parseRecipeFile(text);
    if (!file.ok) {
      return file;
    }
    if ('proposals' in file.value) {
      return fail('import-not-recognized');
    }
    const recipes = file.value.recipes.map((recipe) => new BasePublication(recipe).recipe);
    const plan = planImport({ complete: true, recipes }, store.getSnapshot().base, true);
    const changed = [...plan.added, ...plan.updated];
    const published = await base.publish(changed, (done) => onProgress(done, changed.length));
    return published.ok
      ? ok({ added: plan.added.length, updated: plan.updated.length, skipped: plan.skipped })
      : published;
  },
});

export type BaseUseCases = ReturnType<typeof createBaseUseCases>;
