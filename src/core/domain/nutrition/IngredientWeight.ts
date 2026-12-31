import type { Ingredient } from '@/core/domain/ingredients/model';
import type { IngredientNutrition, IngredientWeightInterface } from './interface';

const GRAMS: Partial<Record<string, number>> = { g: 1, kg: 1000, pincée: 0.4 };

const MILLILITRES: Partial<Record<string, number>> = { ml: 1, cl: 10, l: 1000, cc: 5, cs: 15 };

const PIECE = 'pièce';

export class IngredientWeight implements IngredientWeightInterface {
  readonly #ingredient: Ingredient;
  readonly #record: IngredientNutrition;
  readonly #servings: number;

  constructor(ingredient: Ingredient, record: IngredientNutrition, servings: number) {
    this.#ingredient = ingredient;
    this.#record = record;
    this.#servings = servings;
  }

  get grams(): number | null {
    const { quantity, quantityMax, unit } = this.#ingredient;
    if (quantity === null) {
      const { dose } = this.#record;
      return dose === undefined ? null : dose * this.#servings;
    }
    const perUnit = this.#gramsPerUnit(unit ?? PIECE);
    return perUnit === null ? null : ((quantity + (quantityMax ?? quantity)) / 2) * perUnit;
  }

  #gramsPerUnit(unit: string): number | null {
    const { density, units } = this.#record;
    const volume = MILLILITRES[unit];
    if (volume !== undefined) {
      return density === undefined ? null : volume * density;
    }
    return GRAMS[unit] ?? units?.[unit] ?? null;
  }
}
