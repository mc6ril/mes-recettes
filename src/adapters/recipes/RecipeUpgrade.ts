import type { Notebook } from '@/core/domain/notebook/interface';
import type { IngredientLine, Recipe } from '@/core/domain/recipe/model';
import type { RecipeReading, RecipeUpgradeInterface, StoredLine, StoredRecipe } from './interface';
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
  readonly #reading: RecipeReading;

  constructor(stored: StoredRecipe, reading: RecipeReading) {
    this.#stored = stored;
    this.#reading = reading;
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
    return this.#reading.rules.link({
      ...EMPTY_NOTEBOOK,
      ...stored,
      history,
      batchCooking,
      keepPrivate,
      copiedFrom,
      ingredients: ingredients.map((line) => this.#line(line)),
    });
  }

  #line({ adaptation, variant, group, ...ingredient }: StoredLine): IngredientLine {
    const upgraded = adaptation ? new LegacyVariant(ingredient, adaptation, this.#reading).variant : null;
    return { ...ingredient, group, variant: variant ?? upgraded };
  }
}
