import { allIngredients, findIngredient, searchIngredients } from '../ingredients/catalogue';
import type { CatalogueIngredient } from '../ingredients/model';
import type { IngredientBookInterface, IngredientSheet, NutritionTableInterface } from './interface';

export class IngredientBook implements IngredientBookInterface {
  readonly #table: NutritionTableInterface;

  constructor(table: NutritionTableInterface) {
    this.#table = table;
  }

  search(text: string): IngredientSheet[] {
    return this.#matches(text).map((ingredient) => ({
      ...ingredient,
      nutrition: this.#table.find(ingredient.id),
    }));
  }

  #matches(text: string): CatalogueIngredient[] {
    if (text.trim() === '') {
      return allIngredients();
    }
    const byName = searchIngredients(text, Number.POSITIVE_INFINITY);
    const byAlias = findIngredient(text);
    return byAlias && !byName.includes(byAlias) ? [byAlias, ...byName] : byName;
  }
}
