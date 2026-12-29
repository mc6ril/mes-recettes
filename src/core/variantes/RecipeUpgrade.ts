import type { Notebook } from '../carnet/interface';
import { findIngredient } from '../ingredients/catalogue';
import type { Ingredient, IngredientLine, Recipe, Variant } from '../recettes/model';
import type { RecipeUpgradeInterface, StoredLine, StoredRecipe } from './interface';
import { LegacyVariant } from './LegacyVariant';

const EMPTY_NOTEBOOK: Notebook = {
  notes: [],
  healthNotes: [],
  suggestions: [],
  freeNote: '',
  lastCooked: null,
  cookedOn: [],
};

export class RecipeUpgrade implements RecipeUpgradeInterface {
  readonly #stored: StoredRecipe;

  constructor(stored: StoredRecipe) {
    this.#stored = stored;
  }

  get recipe(): Recipe {
    const {
      ingredients,
      history = [],
      batchCooking = false,
      keepPrivate = false,
      copiedFrom = null,
      ...stored
    } = this.#stored;
    return {
      ...EMPTY_NOTEBOOK,
      ...stored,
      history,
      batchCooking,
      keepPrivate,
      copiedFrom,
      ingredients: ingredients.map((line) => this.#line(line)),
    };
  }

  #line({ adaptation, variant, group, ...ingredient }: StoredLine): IngredientLine {
    const upgraded = adaptation ? new LegacyVariant(ingredient, adaptation).variant : null;
    return { ...this.#linked(ingredient), group, variant: this.#linkedVariant(variant ?? upgraded) };
  }

  /** Le nom fait foi : un ingrédient ajouté depuis au catalogue remplace celui qui en tenait lieu. */
  #linked(ingredient: Ingredient): Ingredient {
    const found = findIngredient(ingredient.name);
    return found ? { ...ingredient, ingredientId: found.id } : ingredient;
  }

  #linkedVariant(variant: Variant | null): Variant | null {
    return variant?.kind === 'replace'
      ? { ...variant, by: variant.by.map((ingredient) => this.#linked(ingredient)) }
      : variant;
  }
}
