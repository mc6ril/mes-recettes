import type { IngredientNutrition, NutritionTableInterface } from './interface';
import nutrition from './nutrition.json';

export class NutritionTable implements NutritionTableInterface {
  readonly #records: Map<string, IngredientNutrition>;

  constructor() {
    const records: IngredientNutrition[] = nutrition;
    this.#records = new Map(records.map((record) => [record.id, record]));
  }

  find(ingredientId: string): IngredientNutrition | null {
    return this.#records.get(ingredientId) ?? null;
  }
}
