import type { KitchenLanguage } from '../langue/interface';
import type { EntryFields, IngredientTextInterface } from './interface';
import type { Ingredient } from './model';

export type EntryLanguage = Pick<KitchenLanguage, 'catalogue' | 'reader'>;

export class IngredientText implements IngredientTextInterface {
  readonly #text: string;
  readonly #language: EntryLanguage;

  constructor(text: string, language: EntryLanguage) {
    this.#text = text.trim();
    this.#language = language;
  }

  get ingredient(): Ingredient | null {
    return this.#language.reader.read(this.#text);
  }

  get fields(): EntryFields {
    const { ingredient } = this;
    if (!ingredient) {
      return { amount: '', name: '' };
    }
    const amount = this.#language.reader.write({ ...ingredient, name: '', note: null });
    const onlyAmount = amount !== '' && ingredient.name === this.#text;
    return {
      amount,
      name: onlyAmount ? '' : this.#language.reader.write({ ...ingredient, quantity: null, unit: null }),
    };
  }

  get known(): boolean {
    const { ingredient } = this;
    return ingredient !== null && this.#language.catalogue.find(ingredient.name) !== null;
  }

  get suggestions(): string[] {
    const name = this.ingredient?.name ?? '';
    if (!this.#text.endsWith(name)) {
      return [];
    }
    const amount = this.#text.slice(0, this.#text.length - name.length);
    return this.#language.catalogue.search(name, 6).map((found) => `${amount}${found.name}`);
  }
}
