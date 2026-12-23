import { findIngredient } from '../ingredients/catalogue';
import { IngredientText } from './IngredientText';
import type { EntryFields, IngredientFieldsInterface } from './interface';

export class IngredientFields implements IngredientFieldsInterface {
  readonly #fields: EntryFields;

  constructor(fields: EntryFields) {
    this.#fields = fields;
  }

  get text(): string {
    const { amount, name } = this.#fields;
    return amount ? `${amount} ${name}` : name;
  }

  /** Une quantité écrite avec le nom rejoint son champ. */
  get tidied(): EntryFields {
    const { amount, name } = this.#fields;
    const written = new IngredientText(name);
    const { fields } = written;
    const isAmount =
      amount.trim() === '' || Boolean(written.ingredient?.unit) || findIngredient(fields.name) !== null;
    return fields.amount && isAmount && !findIngredient(name) ? fields : this.#fields;
  }
}
