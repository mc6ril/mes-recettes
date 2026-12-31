import type { Recipe } from '@/core/domain/recipe/model';
import type { HighProteinInterface, NutritionTableInterface } from './interface';
import { RecipeNutrition } from './RecipeNutrition';

const MIN_GRAMS = 25;

const MIN_ENERGY_SHARE = 25;

export class HighProtein implements HighProteinInterface {
  readonly #table: NutritionTableInterface;
  readonly #known = new WeakMap<Recipe, boolean>();

  constructor(table: NutritionTableInterface) {
    this.#table = table;
  }

  matches(recipe: Recipe): boolean {
    const known = this.#known.get(recipe);
    if (known !== undefined) {
      return known;
    }
    const rich = this.#isRich(recipe);
    this.#known.set(recipe, rich);
    return rich;
  }

  #isRich(recipe: Recipe): boolean {
    const { summary } = new RecipeNutrition(recipe, this.#table);
    return (
      summary.status === 'ready' &&
      summary.scope === 'serving' &&
      Math.round(summary.grams.protein) >= MIN_GRAMS &&
      summary.shares.protein >= MIN_ENERGY_SHARE
    );
  }
}
