import type { Recipe } from '@/core/domain/recipe/model';
import type { ReceivedRecipesInterface, RecipeReading } from './interface';
import { parseJson } from './parseJson';
import { RecipeUpgrade } from './RecipeUpgrade';
import { isStoredRecipe } from './storedRecipe';

export class ReceivedRecipes implements ReceivedRecipesInterface {
  readonly #stored: unknown;
  readonly #reading: RecipeReading;

  constructor(stored: unknown, reading: RecipeReading) {
    this.#stored = stored;
    this.#reading = reading;
  }

  get recipes(): Recipe[] {
    return typeof this.#stored === 'object' && this.#stored !== null
      ? Object.entries(this.#stored).flatMap(([id, content]) => this.#read(id, content))
      : [];
  }

  #read(id: string, content: unknown): Recipe[] {
    const parsed = parseJson(String(content));
    return parsed.ok && isStoredRecipe(parsed.value) && parsed.value.id === id
      ? [this.#reading.rules.publishable(new RecipeUpgrade(parsed.value, this.#reading).recipe)]
      : [];
  }
}
