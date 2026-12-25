import { BasePublication } from '../base/BasePublication';
import type { BaseRepositoryInterface } from '../base/interface';
import { parseRecipeFile } from '../recettes/importRecipes';
import { planImport } from '../recettes/planImport';
import { fail, ok, type Result } from '../shared/errors';
import type { KitchenReader } from './context';
import type { ImportReport } from './recipes';

type BasePorts = { store: KitchenReader; base: BaseRepositoryInterface };

export const createBaseUseCases = ({ store, base }: BasePorts) => ({
  publish: async (recipeId: string): Promise<Result<void>> => {
    const recipe = store.getSnapshot().recipes.find(({ id }) => id === recipeId);
    return recipe ? base.publish([new BasePublication(recipe).recipe], () => {}) : fail('recipe-not-found');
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
