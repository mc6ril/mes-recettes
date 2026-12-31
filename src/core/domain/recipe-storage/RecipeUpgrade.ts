import type { Ingredient } from '@/core/domain/ingredients/model';
import type { Notebook } from '@/core/domain/notebook/interface';
import type { IngredientLine, Recipe, Variant } from '@/core/domain/recipe/model';
import type { RecipeUpgradeInterface, StoredLine, StoredRecipe } from './interface';
import { LegacyVariant, type UpgradeLanguage } from './LegacyVariant';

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
  readonly #language: UpgradeLanguage;

  constructor(stored: StoredRecipe, language: UpgradeLanguage) {
    this.#stored = stored;
    this.#language = language;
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
    const upgraded = adaptation ? new LegacyVariant(ingredient, adaptation, this.#language).variant : null;
    return { ...this.#linked(ingredient), group, variant: this.#linkedVariant(variant ?? upgraded) };
  }

  /** Le nom fait foi : un ingrédient ajouté depuis au catalogue remplace celui qui en tenait lieu. */
  #linked(ingredient: Ingredient): Ingredient {
    const found = this.#language.catalogue.find(ingredient.name);
    return found ? { ...ingredient, ingredientId: found.id } : ingredient;
  }

  #linkedVariant(variant: Variant | null): Variant | null {
    return variant?.kind === 'replace'
      ? { ...variant, by: variant.by.map((ingredient) => this.#linked(ingredient)) }
      : variant;
  }
}
