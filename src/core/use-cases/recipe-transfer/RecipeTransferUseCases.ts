import { BaseMatch } from '@/core/domain/base/BaseMatch';
import type { FileDownloadInterface } from '@/core/domain/device/interface';
import type { KitchenLanguage } from '@/core/domain/language/interface';
import type { RecipeRepositoryInterface } from '@/core/domain/recipe-book/interface';
import { RecipeOrigins } from '@/core/domain/recipe-book/RecipeOrigins';
import { exportRecipes } from '@/core/domain/recipe-transfer/exportRecipes';
import type { ImportReport } from '@/core/domain/recipe-transfer/interface';
import { parseRecipeFile } from '@/core/domain/recipe-transfer/parseRecipeFile';
import { planImport } from '@/core/domain/recipe-transfer/planImport';
import { VariantPlan } from '@/core/domain/recipe-transfer/VariantPlan';
import { fail, ok, type Result } from '@/core/shared/errors';
import { dayKey } from '@/core/shared/time';
import { currentHouseholdId } from '@/core/store/currentHouseholdId';
import type { KitchenReaderInterface } from '@/core/store/interface';
import type { FriendUseCasesInterface } from '@/core/use-cases/friends/interface';
import type { SharingUseCasesInterface } from '@/core/use-cases/sharing/interface';
import type { RecipeTransferUseCasesInterface } from './interface';

type RecipeTransferPorts = {
  language: KitchenLanguage;
  store: KitchenReaderInterface;
  recipes: Pick<RecipeRepositoryInterface, 'saveAll' | 'restoreAll'>;
  download: FileDownloadInterface;
  now: () => Date;
  friends: Pick<FriendUseCasesInterface, 'share'>;
  sharing: Pick<SharingUseCasesInterface, 'forget'>;
};

export class RecipeTransferUseCases implements RecipeTransferUseCasesInterface {
  readonly #ports: RecipeTransferPorts;

  constructor(ports: RecipeTransferPorts) {
    this.#ports = ports;
  }

  /** Sans `replace`, une recette déjà présente reste telle quelle : elle a pu être modifiée depuis. */
  async importFile(
    text: string,
    { replace }: { replace: boolean },
    onProgress: (done: number, total: number) => void,
  ): Promise<Result<ImportReport>> {
    const householdId = currentHouseholdId(this.#ports.store);
    if (!householdId.ok) {
      return householdId;
    }
    const file = parseRecipeFile(text, this.#ports.language);
    if (!file.ok) {
      return file;
    }
    const before = this.#ports.store.getSnapshot();
    const known = new RecipeOrigins(before).household;
    const { added, updated, skipped } =
      'proposals' in file.value
        ? new VariantPlan(file.value, known, this.#ports.now().toISOString()).plan
        : planImport(file.value, known, replace);
    const changed = [...added, ...updated];
    const match = new BaseMatch(before.base);
    const own = changed.filter((recipe) => !match.matches(recipe));
    const shared = changed.filter((recipe) => match.matches(recipe));
    let savedCount = 0;
    const kept = await this.#ports.recipes.saveAll(householdId.value, own, (done) => {
      savedCount = done;
      onProgress(done, changed.length);
    });
    const written = own.slice(0, savedCount);
    const unshared = this.#ports.friends.share(before, { saved: written });
    this.#ports.sharing.forget(written.filter(({ keepPrivate }) => keepPrivate).map(({ id }) => id));
    const saved =
      kept.ok && shared.length > 0
        ? await this.#ports.recipes.restoreAll(householdId.value, shared, (done) =>
            onProgress(own.length + done, changed.length),
          )
        : kept;
    return saved.ok ? ok({ added: added.length, updated: updated.length, skipped, unshared }) : saved;
  }

  /** Télécharge toutes les recettes du foyer ; renvoie leur nombre. */
  exportFile(): Result<number> {
    const kitchen = this.#ports.store.getSnapshot();
    if (kitchen.status !== 'ready') {
      return fail('household-not-ready');
    }
    const known = new RecipeOrigins(kitchen).household;
    const date = this.#ports.now();
    this.#ports.download.save({
      name: `mes-recettes-${dayKey(date)}.json`,
      content: exportRecipes(known, date, this.#ports.language.compare),
    });
    return ok(known.length);
  }
}
