import type { IngredientLine, Recipe } from '../recettes/model';
import type { RecipeUpgradeInterface, StoredLine, StoredRecipe } from './interface';
import { LegacyVariant } from './LegacyVariant';

export class RecipeUpgrade implements RecipeUpgradeInterface {
  readonly #stored: StoredRecipe;

  constructor(stored: StoredRecipe) {
    this.#stored = stored;
  }

  get recipe(): Recipe {
    return { ...this.#stored, ingredients: this.#stored.ingredients.map((line) => this.#line(line)) };
  }

  #line({ adaptation, variant, group, ...ingredient }: StoredLine): IngredientLine {
    const upgraded = adaptation ? new LegacyVariant(ingredient, adaptation).variant : null;
    return { ...ingredient, group, variant: variant ?? upgraded };
  }
}
