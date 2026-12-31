import type { Ingredient } from '@/core/domain/ingredients/model';
import type { KitchenLanguage } from '@/core/domain/language/interface';
import type { Variant } from '@/core/domain/recipe/model';
import type { LegacyAdaptation, LegacyVariantInterface } from './interface';

const MAXIMUM = /\s*max$/i;

export type UpgradeLanguage = Pick<KitchenLanguage, 'catalogue' | 'reader' | 'words'>;

export class LegacyVariant implements LegacyVariantInterface {
  readonly #original: Ingredient;
  readonly #adaptation: LegacyAdaptation;
  readonly #language: UpgradeLanguage;

  constructor(original: Ingredient, adaptation: LegacyAdaptation, language: UpgradeLanguage) {
    this.#original = original;
    this.#adaptation = adaptation;
    this.#language = language;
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
    const read = this.#language.reader.read(amount);
    if (!read || read.quantity === null) {
      return null;
    }
    if (read.name !== amount) {
      return this.#language.catalogue.find(read.name) ? read : null;
    }
    return {
      ...this.#original,
      quantity: read.quantity,
      quantityMax: read.quantityMax,
      unit: read.unit ?? this.#original.unit,
      note: MAXIMUM.test(text) ? this.#language.words.maximum : this.#original.note,
    };
  }
}
