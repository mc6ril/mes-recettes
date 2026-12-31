import type { RecipePartsInterface } from '@/core/domain/notebook/interface';
import type { Recipe } from '@/core/domain/recipe/model';
import type { RecipeCodecInterface, RecipeReading, StoredRecipe } from './interface';
import { ReceivedRecipes } from './ReceivedRecipes';
import { RecipeUpgrade } from './RecipeUpgrade';

export class RecipeCodec implements RecipeCodecInterface {
  readonly #reading: RecipeReading;

  constructor(reading: RecipeReading) {
    this.#reading = reading;
  }

  read(stored: StoredRecipe): Recipe {
    return new RecipeUpgrade(stored, this.#reading).recipe;
  }

  readShared(contents: unknown): Recipe[] {
    return new ReceivedRecipes(contents, this.#reading).recipes;
  }

  split(recipe: Recipe): RecipePartsInterface {
    return this.#reading.rules.split(recipe);
  }
}
