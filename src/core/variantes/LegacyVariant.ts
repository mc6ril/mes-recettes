import { findIngredient } from '../ingredients/catalogue';
import type { Ingredient, Variant } from '../recettes/model';
import { parseIngredientLine } from '../recettes/parseIngredient';
import type { LegacyAdaptation, LegacyVariantInterface } from './interface';

const MAXIMUM = /\s*max$/i;

export class LegacyVariant implements LegacyVariantInterface {
  readonly #original: Ingredient;
  readonly #adaptation: LegacyAdaptation;

  constructor(original: Ingredient, adaptation: LegacyAdaptation) {
    this.#original = original;
    this.#adaptation = adaptation;
  }

  get variant(): Variant {
    const { kind, text } = this.#adaptation;
    if (kind !== 'replace') {
      return { kind };
    }
    const replacement = this.#replacement(text);
    return replacement ? { kind: 'replace', by: [replacement] } : { kind: 'unclear', text };
  }

  #replacement(text: string): Ingredient | null {
    const amount = text.replace(MAXIMUM, '').trim();
    const read = parseIngredientLine(amount);
    if (!read || read.quantity === null) {
      return null;
    }
    if (read.name !== amount) {
      return findIngredient(read.name) ? read : null;
    }
    return {
      ...this.#original,
      quantity: read.quantity,
      quantityMax: read.quantityMax,
      unit: read.unit ?? this.#original.unit,
      note: MAXIMUM.test(text) ? 'maximum' : this.#original.note,
    };
  }
}
