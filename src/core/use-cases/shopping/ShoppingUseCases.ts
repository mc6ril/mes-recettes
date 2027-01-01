import type { ShoppingRepositoryInterface } from '@/core/domain/shopping/interface';
import type { ExtraItem, ShoppingItem } from '@/core/domain/shopping/model';
import { fail, type Result } from '@/core/shared/errors';
import { squeeze } from '@/core/shared/text';
import { currentHouseholdId } from '@/core/store/currentHouseholdId';
import type { KitchenReaderInterface } from '@/core/store/interface';
import type { WeekUseCasesInterface } from '@/core/use-cases/week/interface';
import type { ShoppingUseCasesInterface } from './interface';

type ShoppingPorts = {
  store: KitchenReaderInterface;
  shopping: ShoppingRepositoryInterface;
  week: Pick<WeekUseCasesInterface, 'keep' | 'releaseUnplaced'>;
  newId: () => string;
};

export class ShoppingUseCases implements ShoppingUseCasesInterface {
  readonly #ports: ShoppingPorts;

  constructor(ports: ShoppingPorts) {
    this.#ports = ports;
  }

  /** Ajoute la recette ou change ses portions ; null reprend celles de la semaine, sinon de la fiche. */
  select(recipeId: string, servings: number | null): Result<void> {
    const householdId = currentHouseholdId(this.#ports.store);
    if (!householdId.ok) {
      return householdId;
    }
    const { recipes, week: known } = this.#ports.store.getSnapshot();
    const chosen =
      servings ??
      known?.find((planned) => planned.recipeId === recipeId)?.servings ??
      recipes.find(({ id }) => id === recipeId)?.servings ??
      1;
    const selected = this.#ports.shopping.select(householdId.value, { recipeId, servings: chosen });
    return selected.ok ? this.#ports.week.keep(recipeId, chosen) : selected;
  }

  unselect(recipeId: string): Result<void> {
    const householdId = currentHouseholdId(this.#ports.store);
    if (!householdId.ok) {
      return householdId;
    }
    const unselected = this.#ports.shopping.unselect(householdId.value, recipeId);
    return unselected.ok ? this.#ports.week.releaseUnplaced(recipeId) : unselected;
  }

  addExtra(text: string): Result<void> {
    const name = squeeze(text);
    if (!name) {
      return fail('extra-name-empty');
    }
    const householdId = currentHouseholdId(this.#ports.store);
    return householdId.ok
      ? this.#ports.shopping.addExtra(householdId.value, { id: this.#ports.newId(), name, amounts: [] })
      : householdId;
  }

  removeExtra(extraId: string): Result<void> {
    const householdId = currentHouseholdId(this.#ports.store);
    return householdId.ok ? this.#ports.shopping.removeExtra(householdId.value, extraId) : householdId;
  }

  toggle(
    { key, signature, checked }: Pick<ShoppingItem, 'key' | 'signature' | 'checked'>,
    userId: string,
  ): Result<void> {
    const householdId = currentHouseholdId(this.#ports.store);
    if (!householdId.ok) {
      return householdId;
    }
    return checked
      ? this.#ports.shopping.uncheck(householdId.value, key)
      : this.#ports.shopping.check(householdId.value, { key, signature, by: userId });
  }

  finish(kept: ExtraItem[]): Result<void> {
    const householdId = currentHouseholdId(this.#ports.store);
    return householdId.ok
      ? this.#ports.shopping.clear(householdId.value, this.#ports.store.getSnapshot().shopping, kept)
      : householdId;
  }
}
