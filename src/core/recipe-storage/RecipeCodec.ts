import type { RecipePartsInterface } from '../notebook/interface';
import { RecipeParts } from '../notebook/RecipeParts';
import type { Recipe } from '../recipe/model';
import type { RecipeCodecInterface, StoredRecipe } from './interface';
import type { UpgradeLanguage } from './LegacyVariant';
import { ReceivedRecipes } from './ReceivedRecipes';
import { RecipeUpgrade } from './RecipeUpgrade';

export class RecipeCodec implements RecipeCodecInterface {
  readonly #language: UpgradeLanguage;

  constructor(language: UpgradeLanguage) {
    this.#language = language;
  }

  read(stored: StoredRecipe): Recipe {
    return new RecipeUpgrade(stored, this.#language).recipe;
  }

  readShared(contents: unknown): Recipe[] {
    return new ReceivedRecipes(contents, this.#language).recipes;
  }

  split(recipe: Recipe): RecipePartsInterface {
    return new RecipeParts(recipe);
  }
}
