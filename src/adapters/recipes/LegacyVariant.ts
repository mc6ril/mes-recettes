import type { Ingredient } from '@/core/domain/ingredients/model';
import type { Variant } from '@/core/domain/recipe/model';
import type { LegacyAdaptation, LegacyReading, LegacyVariantInterface } from './interface';

const MAXIMUM = /\s*max$/i;

export class LegacyVariant implements LegacyVariantInterface {
  readonly #original: Ingredient;
  readonly #adaptation: LegacyAdaptation;
  readonly #reading: LegacyReading;

  constructor(original: Ingredient, adaptation: LegacyAdaptation, reading: LegacyReading) {
    this.#original = original;
    this.#adaptation = adaptation;
    this.#reading = reading;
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
    const read = this.#reading.reader.read(amount);
    if (!read || read.quantity === null) {
      return null;
    }
    if (read.name !== amount) {
      return this.#reading.catalogue.find(read.name) ? read : null;
    }
    return {
      ...this.#original,
      quantity: read.quantity,
      quantityMax: read.quantityMax,
      unit: read.unit ?? this.#original.unit,
      note: MAXIMUM.test(text) ? this.#reading.words.maximum : this.#original.note,
    };
  }
}
