import type { Benchmark, DishBenchmarksInterface, Intake } from './interface';

const KCAL_PER_GRAM = { protein: 4, carbs: 4, fat: 9 };

const TARGETS = { produce: 150, fiber: 7, protein: 10, saturated: 10 };

const TOLERANCE = 0.1;

/** Situe un plat, par personne ; sans vraie portion, seules les parts de calories ont un sens. */
export class DishBenchmarks implements DishBenchmarksInterface {
  readonly #intake: Intake;
  readonly #byServing: boolean;

  constructor(intake: Intake, byServing: boolean) {
    this.#intake = intake;
    this.#byServing = byServing;
  }

  get all(): Benchmark[] {
    const { produce, fiber, protein, saturated } = this.#intake;
    const shares = [
      this.#atLeast('protein', this.#energyShare(protein * KCAL_PER_GRAM.protein)),
      this.#atMost('saturated', this.#energyShare(saturated * KCAL_PER_GRAM.fat)),
    ];
    return this.#byServing
      ? [this.#atLeast('produce', produce), this.#atLeast('fiber', fiber), ...shares]
      : shares;
  }

  #energyShare(kcal: number): number {
    const { protein, carbs, fat } = this.#intake;
    const total = protein * KCAL_PER_GRAM.protein + carbs * KCAL_PER_GRAM.carbs + fat * KCAL_PER_GRAM.fat;
    return total === 0 ? 0 : (kcal / total) * 100;
  }

  #atLeast(key: Benchmark['key'], value: number): Benchmark {
    const target = TARGETS[key];
    return { key, value, target, level: value < target * (1 - TOLERANCE) ? 'low' : 'good' };
  }

  #atMost(key: Benchmark['key'], value: number): Benchmark {
    const target = TARGETS[key];
    return { key, value, target, level: value > target * (1 + TOLERANCE) ? 'high' : 'good' };
  }
}
