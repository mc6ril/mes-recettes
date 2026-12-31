import { BasePublication } from '@/core/domain/base/BasePublication';
import type { Recipe } from '@/core/domain/recipe/model';
import { parseJson } from '@/core/shared/json';
import type { ReceivedRecipesInterface } from './interface';
import type { UpgradeLanguage } from './LegacyVariant';
import { RecipeUpgrade } from './RecipeUpgrade';
import { isStoredRecipe } from './storedRecipe';

export class ReceivedRecipes implements ReceivedRecipesInterface {
  readonly #stored: unknown;
  readonly #language: UpgradeLanguage;

  constructor(stored: unknown, language: UpgradeLanguage) {
    this.#stored = stored;
    this.#language = language;
  }

  get recipes(): Recipe[] {
    return typeof this.#stored === 'object' && this.#stored !== null
      ? Object.entries(this.#stored).flatMap(([id, content]) => this.#read(id, content))
      : [];
  }

  #read(id: string, content: unknown): Recipe[] {
    const parsed = parseJson(String(content));
    return parsed.ok && isStoredRecipe(parsed.value) && parsed.value.id === id
      ? [new BasePublication(new RecipeUpgrade(parsed.value, this.#language).recipe).recipe]
      : [];
  }
}
