import { BaseCandidates } from '@/core/domain/base/BaseCandidates';
import { BaseMatch } from '@/core/domain/base/BaseMatch';
import { BasePublication } from '@/core/domain/base/BasePublication';
import type { BaseRepositoryInterface } from '@/core/domain/base/interface';
import type { KitchenLanguage } from '@/core/domain/language/interface';
import { fromForm } from '@/core/domain/recipe-form/fromForm';
import type { RecipeForm } from '@/core/domain/recipe-form/model';
import type { ImportReport } from '@/core/domain/recipe-transfer/interface';
import { parseRecipeFile } from '@/core/domain/recipe-transfer/parseRecipeFile';
import { planImport } from '@/core/domain/recipe-transfer/planImport';
import { fail, ok, type Result } from '@/core/shared/errors';
import type { KitchenReaderInterface } from '@/core/store/interface';
import type { FriendUseCasesInterface } from '@/core/use-cases/friends/interface';
import type { BaseUseCasesInterface } from './interface';

type BasePorts = {
  language: KitchenLanguage;
  store: KitchenReaderInterface;
  base: BaseRepositoryInterface;
  friends: Pick<FriendUseCasesInterface, 'share'>;
};

export class BaseUseCases implements BaseUseCasesInterface {
  readonly #ports: BasePorts;

  constructor(ports: BasePorts) {
    this.#ports = ports;
  }

  async add(recipeId: string): Promise<Result<void>> {
    const before = this.#ports.store.getSnapshot();
    if (before.base.some(({ id }) => id === recipeId)) {
      return fail('recipe-already-shared');
    }
    const found = new BaseCandidates(before).recipes.find(({ id }) => id === recipeId);
    if (!found) {
      return fail('recipe-not-found');
    }
    const { recipe } = new BasePublication(found);
    const published = await this.#ports.base.publish([recipe], () => {});
    if (published.ok) {
      this.#ports.friends.share(before, { base: [...before.base, recipe] });
    }
    return published;
  }

  async save(form: RecipeForm, recipeId: string): Promise<Result<void>> {
    const { base: shared } = this.#ports.store.getSnapshot();
    const existing = shared.find(({ id }) => id === recipeId);
    if (!existing) {
      return fail('recipe-not-found');
    }
    const typed = fromForm(form, { existing, suffix: '', language: this.#ports.language });
    if (!typed.ok) {
      return typed;
    }
    const { recipe } = new BasePublication(typed.value);
    return new BaseMatch(shared).matches(recipe)
      ? ok(undefined)
      : this.#ports.base.publish([recipe], () => {});
  }

  async withdraw(recipeId: string): Promise<Result<void>> {
    const before = this.#ports.store.getSnapshot();
    const withdrawn = await this.#ports.base.withdraw(recipeId);
    if (withdrawn.ok) {
      this.#ports.friends.share(before, { base: before.base.filter(({ id }) => id !== recipeId) });
    }
    return withdrawn;
  }

  async importFile(
    text: string,
    onProgress: (done: number, total: number) => void,
  ): Promise<Result<ImportReport>> {
    const file = parseRecipeFile(text, this.#ports.language);
    if (!file.ok) {
      return file;
    }
    if ('proposals' in file.value) {
      return fail('import-not-recognized');
    }
    const recipes = file.value.recipes.map((recipe) => new BasePublication(recipe).recipe);
    const before = this.#ports.store.getSnapshot();
    const plan = planImport({ complete: true, recipes }, before.base, true);
    const changed = [...plan.added, ...plan.updated];
    const published = await this.#ports.base.publish(changed, (done) => onProgress(done, changed.length));
    if (!published.ok) {
      return published;
    }
    this.#ports.friends.share(before, { base: [...before.base, ...plan.added] });
    return ok({
      added: plan.added.length,
      updated: plan.updated.length,
      skipped: plan.skipped,
      unshared: 0,
    });
  }
}
