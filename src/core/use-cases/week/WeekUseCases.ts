import type { ShoppingRepositoryInterface } from '@/core/domain/shopping/interface';
import type { WeekRepositoryInterface, WeekSlot } from '@/core/domain/week/interface';
import { WeekPlan } from '@/core/domain/week/WeekPlan';
import { ok, type Result } from '@/core/shared/errors';
import type { TextOrder } from '@/core/shared/text';
import { dayKey } from '@/core/shared/time';
import { currentHouseholdId } from '@/core/store/currentHouseholdId';
import type { KitchenReaderInterface } from '@/core/store/interface';
import type { WeekUseCasesInterface } from './interface';

type WeekPorts = {
  store: KitchenReaderInterface;
  week: WeekRepositoryInterface;
  shopping: Pick<ShoppingRepositoryInterface, 'unselect'>;
  now: () => Date;
  compare: TextOrder;
};

export class WeekUseCases implements WeekUseCasesInterface {
  readonly #ports: WeekPorts;

  constructor(ports: WeekPorts) {
    this.#ports = ports;
  }

  keep(recipeId: string, servings: number): Result<void> {
    const householdId = currentHouseholdId(this.#ports.store);
    return householdId.ok ? this.#ports.week.keep(householdId.value, recipeId, servings) : householdId;
  }

  place(recipeId: string, slot: WeekSlot | null): Result<void> {
    const householdId = currentHouseholdId(this.#ports.store);
    if (!householdId.ok) {
      return householdId;
    }
    const { week, recipes } = this.#ports.store.getSnapshot();
    const servings =
      week?.find((planned) => planned.recipeId === recipeId)?.servings ??
      recipes.find(({ id }) => id === recipeId)?.servings ??
      1;
    return this.#ports.week.place(householdId.value, { recipeId, servings, slot });
  }

  releaseUnplaced(recipeId: string): Result<void> {
    const { week, recipes } = this.#ports.store.getSnapshot();
    const { unplaced } = new WeekPlan(
      { week: week ?? [], recipes, compare: this.#ports.compare },
      { today: dayKey(this.#ports.now()), shown: 'current' },
    );
    return unplaced.some(({ recipe }) => recipe.id === recipeId) ? this.remove(recipeId) : ok(undefined);
  }

  withdraw(recipeId: string): Result<void> {
    const householdId = currentHouseholdId(this.#ports.store);
    if (!householdId.ok) {
      return householdId;
    }
    const { selection } = this.#ports.store.getSnapshot().shopping;
    const removed = this.remove(recipeId);
    return removed.ok && selection.some((choice) => choice.recipeId === recipeId)
      ? this.#ports.shopping.unselect(householdId.value, recipeId)
      : removed;
  }

  remove(recipeId: string): Result<void> {
    const householdId = currentHouseholdId(this.#ports.store);
    if (!householdId.ok) {
      return householdId;
    }
    const { week } = this.#ports.store.getSnapshot();
    const absent = week !== null && !week.some((planned) => planned.recipeId === recipeId);
    return absent ? ok(undefined) : this.#ports.week.remove(householdId.value, recipeId);
  }
}
