import { BaseCandidates } from '../base/BaseCandidates';
import { BaseMatch } from '../base/BaseMatch';
import { BasePublication } from '../base/BasePublication';
import type { BaseRepositoryInterface } from '../base/interface';
import type { KitchenLanguage } from '../language/interface';
import { fromForm } from '../recipe-form/fromForm';
import type { RecipeForm } from '../recipe-form/model';
import { parseRecipeFile } from '../recipe-transfer/parseRecipeFile';
import { planImport } from '../recipe-transfer/planImport';
import { fail, ok, type Result } from '../shared/errors';
import type { KitchenReader } from './context';
import type { FriendUseCasesInterface } from './interface';
import type { ImportReport } from './recipeUseCases';

type BasePorts = {
  language: KitchenLanguage;
  store: KitchenReader;
  base: BaseRepositoryInterface;
  sharing: Pick<FriendUseCasesInterface, 'share'>;
};

export const createBaseUseCases = ({ language, store, base, sharing }: BasePorts) => ({
  add: async (recipeId: string): Promise<Result<void>> => {
    const before = store.getSnapshot();
    if (before.base.some(({ id }) => id === recipeId)) {
      return fail('recipe-already-shared');
    }
    const found = new BaseCandidates(before).recipes.find(({ id }) => id === recipeId);
    if (!found) {
      return fail('recipe-not-found');
    }
    const { recipe } = new BasePublication(found);
    const published = await base.publish([recipe], () => {});
    if (published.ok) {
      sharing.share(before, { base: [...before.base, recipe] });
    }
    return published;
  },

  save: async (form: RecipeForm, recipeId: string): Promise<Result<void>> => {
    const { base: shared } = store.getSnapshot();
    const existing = shared.find(({ id }) => id === recipeId);
    if (!existing) {
      return fail('recipe-not-found');
    }
    const typed = fromForm(form, { existing, suffix: '', language });
    if (!typed.ok) {
      return typed;
    }
    const { recipe } = new BasePublication(typed.value);
    return new BaseMatch(shared).matches(recipe) ? ok(undefined) : base.publish([recipe], () => {});
  },

  withdraw: async (recipeId: string): Promise<Result<void>> => {
    const before = store.getSnapshot();
    const withdrawn = await base.withdraw(recipeId);
    if (withdrawn.ok) {
      sharing.share(before, { base: before.base.filter(({ id }) => id !== recipeId) });
    }
    return withdrawn;
  },

  importFile: async (
    text: string,
    onProgress: (done: number, total: number) => void,
  ): Promise<Result<ImportReport>> => {
    const file = parseRecipeFile(text, language);
    if (!file.ok) {
      return file;
    }
    if ('proposals' in file.value) {
      return fail('import-not-recognized');
    }
    const recipes = file.value.recipes.map((recipe) => new BasePublication(recipe).recipe);
    const before = store.getSnapshot();
    const plan = planImport({ complete: true, recipes }, before.base, true);
    const changed = [...plan.added, ...plan.updated];
    const published = await base.publish(changed, (done) => onProgress(done, changed.length));
    if (!published.ok) {
      return published;
    }
    sharing.share(before, { base: [...before.base, ...plan.added] });
    return ok({
      added: plan.added.length,
      updated: plan.updated.length,
      skipped: plan.skipped,
      unshared: 0,
    });
  },
});

export type BaseUseCases = ReturnType<typeof createBaseUseCases>;
