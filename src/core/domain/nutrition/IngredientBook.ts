import type { IngredientCatalogueInterface } from '@/core/domain/ingredients/interface';
import type { CatalogueIngredient } from '@/core/domain/ingredients/model';
import type { IngredientBookInterface, IngredientSheet, NutritionTableInterface } from './interface';

export class IngredientBook implements IngredientBookInterface {
  readonly #table: NutritionTableInterface;
  readonly #catalogue: IngredientCatalogueInterface;

  constructor(table: NutritionTableInterface, catalogue: IngredientCatalogueInterface) {
    this.#table = table;
    this.#catalogue = catalogue;
  }

  search(text: string): IngredientSheet[] {
    return this.#matches(text).map((ingredient) => ({
      ...ingredient,
      nutrition: this.#table.find(ingredient.id),
    }));
  }

  #matches(text: string): CatalogueIngredient[] {
    if (text.trim() === '') {
      return this.#catalogue.all;
    }
    const byName = this.#catalogue.search(text, Number.POSITIVE_INFINITY);
    const byAlias = this.#catalogue.find(text);
    return byAlias && !byName.includes(byAlias) ? [byAlias, ...byName] : byName;
  }
}
