import { ok, type Result } from '../shared/errors';
import { dayKey } from '../shared/time';
import { currentHouseholdId, type KitchenReader } from '../usecases/context';
import type { WeekRepositoryInterface, WeekSlot, WeekUseCasesInterface } from './interface';
import { WeekPlan } from './WeekPlan';

type WeekPorts = { store: KitchenReader; week: WeekRepositoryInterface; now: () => Date };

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
      { week: week ?? [], recipes },
      { today: dayKey(this.#ports.now()), shown: 'current' },
    );
    return unplaced.some(({ recipe }) => recipe.id === recipeId) ? this.remove(recipeId) : ok(undefined);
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
