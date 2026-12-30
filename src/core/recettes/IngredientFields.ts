import { type EntryLanguage, IngredientText } from './IngredientText';
import type { EntryFields, IngredientFieldsInterface } from './interface';

export class IngredientFields implements IngredientFieldsInterface {
  readonly #fields: EntryFields;
  readonly #language: EntryLanguage;

  constructor(fields: EntryFields, language: EntryLanguage) {
    this.#fields = fields;
    this.#language = language;
  }

  get text(): string {
    const { amount, name } = this.#fields;
    return amount ? `${amount} ${name}` : name;
  }

  /** Une quantité écrite avec le nom rejoint son champ. */
  get tidied(): EntryFields {
    const { amount, name } = this.#fields;
    const written = new IngredientText(name, this.#language);
    const { fields } = written;
    const isAmount =
      amount.trim() === '' ||
      Boolean(written.ingredient?.unit) ||
      this.#language.catalogue.find(fields.name) !== null;
    return fields.amount && isAmount && !this.#language.catalogue.find(name) ? fields : this.#fields;
  }
}
