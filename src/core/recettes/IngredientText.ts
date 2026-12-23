import { findIngredient, searchIngredients } from '../ingredients/catalogue';
import type { EntryFields, IngredientTextInterface } from './interface';
import type { Ingredient } from './model';
import { ingredientToText, parseIngredientLine } from './parseIngredient';

export class IngredientText implements IngredientTextInterface {
  readonly #text: string;

  constructor(text: string) {
    this.#text = text.trim();
  }

  get ingredient(): Ingredient | null {
    return parseIngredientLine(this.#text);
  }

  get fields(): EntryFields {
    const { ingredient } = this;
    if (!ingredient) {
      return { amount: '', name: '' };
    }
    const amount = ingredientToText({ ...ingredient, name: '', note: null });
    const onlyAmount = amount !== '' && ingredient.name === this.#text;
    return {
      amount,
      name: onlyAmount ? '' : ingredientToText({ ...ingredient, quantity: null, unit: null }),
    };
  }

  get known(): boolean {
    const { ingredient } = this;
    return ingredient !== null && findIngredient(ingredient.name) !== null;
  }

  get suggestions(): string[] {
    const name = this.ingredient?.name ?? '';
    if (!this.#text.endsWith(name)) {
      return [];
    }
    const amount = this.#text.slice(0, this.#text.length - name.length);
    return searchIngredients(name, 6).map((found) => `${amount}${found.name}`);
  }
}
