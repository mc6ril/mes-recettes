import { BasePublication } from '@/core/domain/base/BasePublication';
import type { IngredientCatalogueInterface } from '@/core/domain/ingredients/interface';
import type { Ingredient } from '@/core/domain/ingredients/model';
import type { RecipePartsInterface } from '@/core/domain/notebook/interface';
import { RecipeParts } from '@/core/domain/notebook/RecipeParts';
import type { Recipe, Variant } from '@/core/domain/recipe/model';
import type { StorageRulesInterface } from './interface';

export class StorageRules implements StorageRulesInterface {
  readonly #catalogue: IngredientCatalogueInterface;

  constructor(catalogue: IngredientCatalogueInterface) {
    this.#catalogue = catalogue;
  }

  link(recipe: Recipe): Recipe {
    return {
      ...recipe,
      ingredients: recipe.ingredients.map((line) => ({
        ...this.#linked(line),
        variant: this.#linkedVariant(line.variant),
      })),
    };
  }

  publishable(recipe: Recipe): Recipe {
    return new BasePublication(recipe).recipe;
  }

  split(recipe: Recipe): RecipePartsInterface {
    return new RecipeParts(recipe);
  }

  #linked<Line extends Ingredient>(line: Line): Line {
    const found = this.#catalogue.find(line.name);
    return found ? { ...line, ingredientId: found.id } : line;
  }

  #linkedVariant(variant: Variant | null): Variant | null {
    return variant?.kind === 'replace'
      ? { ...variant, by: variant.by.map((ingredient) => this.#linked(ingredient)) }
      : variant;
  }
}
