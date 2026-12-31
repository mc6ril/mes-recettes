import type { Benchmark, Cause, Contribution, DishBenchmarksInterface, Intake } from './interface';

const KCAL_PER_GRAM = { protein: 4, carbs: 4, fat: 9 };

const TARGETS = { produce: 150, fiber: 7, protein: 10, saturated: 10 };

const TOLERANCE = 0.1;

const MAX_CAUSES = 3;

const MIN_CAUSE_SHARE = 10;

/** Situe un plat, par personne ; sans vraie portion, seules les parts de calories ont un sens. */
export class DishBenchmarks implements DishBenchmarksInterface {
  readonly #intake: Intake;
  readonly #byServing: boolean;
  readonly #saturatedBy: Contribution[];

  constructor(intake: Intake, byServing: boolean, saturatedBy: Contribution[]) {
    this.#intake = intake;
    this.#byServing = byServing;
    this.#saturatedBy = saturatedBy;
  }

  get all(): Benchmark[] {
    const { produce, fiber, protein, saturated } = this.#intake;
    const shares = [
      this.#atLeast('protein', this.#energyShare(protein * KCAL_PER_GRAM.protein)),
      this.#atMost('saturated', this.#energyShare(saturated * KCAL_PER_GRAM.fat), this.#saturatedBy),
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
    return { key, value, target, level: value < target * (1 - TOLERANCE) ? 'low' : 'good', causes: [] };
  }

  #atMost(key: Benchmark['key'], value: number, contributions: Contribution[]): Benchmark {
    const target = TARGETS[key];
    return value > target * (1 + TOLERANCE)
      ? { key, value, target, level: 'high', causes: this.#mainCauses(contributions) }
      : { key, value, target, level: 'good', causes: [] };
  }

  #mainCauses(contributions: Contribution[]): Cause[] {
    const byName = new Map<string, number>();
    for (const { name, grams } of contributions) {
      byName.set(name, (byName.get(name) ?? 0) + grams);
    }
    const total = contributions.reduce((sum, { grams }) => sum + grams, 0);
    return [...byName]
      .map(([name, grams]) => ({ name, share: Math.round((grams / total) * 100) }))
      .filter(({ share }) => share >= MIN_CAUSE_SHARE)
      .sort((a, b) => b.share - a.share)
      .slice(0, MAX_CAUSES);
  }
}
