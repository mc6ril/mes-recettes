import { BasePublication } from '../base/BasePublication';
import { parseJson } from '../recettes/importRecipes';
import type { Recipe } from '../recettes/model';
import { isRecipe } from '../recettes/readExport';
import type { UpgradeLanguage } from '../variantes/LegacyVariant';
import { RecipeUpgrade } from '../variantes/RecipeUpgrade';
import type { ReceivedRecipesInterface } from './interface';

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
    return parsed.ok && isRecipe(parsed.value) && parsed.value.id === id
      ? [new BasePublication(new RecipeUpgrade(parsed.value, this.#language).recipe).recipe]
      : [];
  }
}
