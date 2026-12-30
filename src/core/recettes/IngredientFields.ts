import { type EntryLanguage, IngredientText } from './IngredientText';
import type { EntryFields, IngredientFieldsInterface } from './interface';
import type { Ingredient } from './model';

export const isBlank = ({ quantity, name }: EntryFields): boolean => !quantity.trim() && !name.trim();

export class IngredientFields implements IngredientFieldsInterface {
  readonly #fields: EntryFields;
  readonly #language: EntryLanguage;

  constructor(fields: EntryFields, language: EntryLanguage) {
    this.#fields = fields;
    this.#language = language;
  }

  get ingredient(): Ingredient | null {
    if (isBlank(this.#fields)) {
      return null;
    }
    const { quantity, unit, name } = this.tidied;
    const { reader } = this.#language;
    const amount = quantity.trim() ? reader.readQuantity(quantity) : { quantity: null, quantityMax: null };
    if (!amount) {
      const free = reader.readName(`${quantity} ${name}`);
      return free && { ...free, quantity: null, quantityMax: null, unit };
    }
    const named = reader.readName(name);
    return named ? { ...named, ...amount, unit } : reader.read(`${quantity} ${unit ?? ''}`);
  }

  get tidied(): EntryFields {
    return this.#fromName ?? this.#fromQuantity ?? this.#fields;
  }

  /** « 110 g de polenta » écrit dans le nom. */
  get #fromName(): EntryFields | null {
    const { quantity, unit, name } = this.#fields;
    const { catalogue } = this.#language;
    const { fields } = new IngredientText(name, this.#language);
    if (!fields.quantity || catalogue.find(name)) {
      return null;
    }
    if (!quantity.trim()) {
      return { ...fields, unit: fields.unit ?? unit };
    }
    return fields.unit || catalogue.find(fields.name) ? fields : null;
  }

  /** « 110 g », ou toute la ligne, écrit dans la quantité. */
  get #fromQuantity(): EntryFields | null {
    const { quantity, unit, name } = this.#fields;
    const { fields } = new IngredientText(quantity, this.#language);
    if (!fields.quantity || (!fields.unit && !fields.name) || (fields.name && name.trim())) {
      return null;
    }
    return { ...fields, unit: fields.unit ?? unit, name: fields.name || name };
  }
}
